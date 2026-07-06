# Red pública AWS free-tier-safe: sin NAT Gateway ni Client VPN (ambos tienen costo
# fuera del free tier). Las subredes privadas llegan a S3 via VPC Endpoint gateway
# (gratis) y el acceso administrativo a instancias se hace por SSM Session Manager,
# no por VPN/bastion con IP pública. Ver docs/03-arquitectura-red.md para la justificación.

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = merge(var.tags, { Name = "${var.project_name}-vpc" })
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = merge(var.tags, { Name = "${var.project_name}-igw" })
}

resource "aws_subnet" "public" {
  count                   = length(var.public_subnet_cidrs)
  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = true

  tags = merge(var.tags, { Name = "${var.project_name}-public-${count.index + 1}" })
}

resource "aws_subnet" "private" {
  count             = length(var.private_subnet_cidrs)
  vpc_id            = aws_vpc.main.id
  cidr_block        = var.private_subnet_cidrs[count.index]
  availability_zone = var.availability_zones[count.index]

  tags = merge(var.tags, { Name = "${var.project_name}-private-${count.index + 1}" })
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }

  tags = merge(var.tags, { Name = "${var.project_name}-public-rt" })
}

resource "aws_route_table_association" "public" {
  count          = length(aws_subnet.public)
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# Tabla privada sin ruta 0.0.0.0/0: no hay NAT Gateway (costo fuera de free tier).
# RDS y las ENIs de Lambda viven acá; la única salida que necesitan es al VPC Endpoint de S3.
resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id

  tags = merge(var.tags, { Name = "${var.project_name}-private-rt" })
}

resource "aws_route_table_association" "private" {
  count          = length(aws_subnet.private)
  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private.id
}

# VPC Endpoint gateway a S3: gratis, permite que Lambda/RDS en subred privada
# lean/escriban en S3 (recibos, materiales de sesión) sin salir a internet.
resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.${data.aws_region.current.name}.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = [aws_route_table.public.id, aws_route_table.private.id]

  tags = merge(var.tags, { Name = "${var.project_name}-s3-endpoint" })
}

data "aws_region" "current" {}

# matching-lambda vive en subred privada (sin NAT) pero necesita llamar a la
# API publica de SNS (sns.publish). Interface Endpoint solo en 1 AZ para
# minimizar costo (~$0.01/h), en vez de NAT Gateway (~$0.045/h + trafico).
resource "aws_security_group" "sns_endpoint" {
  name        = "${var.project_name}-sns-endpoint-sg"
  description = "Permite HTTPS desde lambda-sg hacia el VPC Interface Endpoint de SNS"
  vpc_id      = aws_vpc.main.id

  ingress {
    description     = "HTTPS desde los Lambdas"
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.lambda.id]
  }

  # private_dns_enabled hace que la resolucion de sns.<region>.amazonaws.com
  # cambie para TODA la VPC, no solo para los Lambdas: profile-service (EC2)
  # tambien publica a SNS (evento session_completed) y pasa por este mismo endpoint.
  ingress {
    description     = "HTTPS desde las instancias EC2 (profile-service publica session_completed)"
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.app.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(var.tags, { Name = "${var.project_name}-sns-endpoint-sg" })
}

resource "aws_vpc_endpoint" "sns" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${data.aws_region.current.name}.sns"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = [aws_subnet.private[0].id]
  security_group_ids  = [aws_security_group.sns_endpoint.id]
  private_dns_enabled = true

  tags = merge(var.tags, { Name = "${var.project_name}-sns-endpoint" })
}

# --- Security Groups: firewall perimetral por capa ---

# Capa app: instancias EC2 (auth-service, profile-service) expuestas al público.
resource "aws_security_group" "app" {
  name        = "${var.project_name}-app-sg"
  description = "Trafico permitido hacia las instancias EC2 de auth-service/profile-service"
  vpc_id      = aws_vpc.main.id

  ingress {
    description = "HTTP publico"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "App port directo (demo/pruebas)"
    from_port   = var.app_port
    to_port     = var.app_port
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Salida completa (necesaria para SSM, pulls de Docker, etc.)"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(var.tags, { Name = "${var.project_name}-app-sg" })
}

# Capa lambda: ENIs de matching/payments/reputation-lambda dentro de la VPC (subred privada).
resource "aws_security_group" "lambda" {
  name        = "${var.project_name}-lambda-sg"
  description = "Trafico saliente de los Lambdas que necesitan hablar con RDS"
  vpc_id      = aws_vpc.main.id

  egress {
    description = "Salida completa (RDS + VPC endpoint S3)"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(var.tags, { Name = "${var.project_name}-lambda-sg" })
}

# Capa datos: RDS solo acepta conexiones desde la capa app y la capa lambda, nunca desde internet.
resource "aws_security_group" "db" {
  name        = "${var.project_name}-db-sg"
  description = "Solo acepta conexiones desde app-sg y lambda-sg en el puerto de la base de datos"
  vpc_id      = aws_vpc.main.id

  ingress {
    description     = "Postgres desde EC2 (auth/profile-service)"
    from_port       = var.db_port
    to_port         = var.db_port
    protocol        = "tcp"
    security_groups = [aws_security_group.app.id]
  }

  ingress {
    description     = "Postgres desde Lambdas (matching/payments/reputation)"
    from_port       = var.db_port
    to_port         = var.db_port
    protocol        = "tcp"
    security_groups = [aws_security_group.lambda.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(var.tags, { Name = "${var.project_name}-db-sg" })
}
