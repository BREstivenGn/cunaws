# 2x EC2 t3.micro, uno por servicio "siempre-on" (auth-service, profile-service).
# Acceso administrativo via SSM Session Manager (rol con AmazonSSMManagedInstanceCore),
# sin puerto 22 abierto y sin bastion/VPN. Ver docs/03-arquitectura-red.md.

data "aws_region" "current" {}

data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-*-x86_64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

resource "aws_iam_role" "ec2" {
  name = "${var.project_name}-ec2-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ec2.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = merge(var.tags, { Name = "${var.project_name}-ec2-role" })
}

# Permite administrar la instancia via Session Manager, sin abrir el puerto 22.
resource "aws_iam_role_policy_attachment" "ec2_ssm" {
  role       = aws_iam_role.ec2.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# Acceso minimo: solo al bucket y a la cola de este proyecto, nada de "*".
data "aws_iam_policy_document" "ec2_scoped" {
  statement {
    sid       = "BucketReadWrite"
    effect    = "Allow"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["${var.bucket_arn}/*"]
  }
  statement {
    sid       = "EnqueueTutoringRequests"
    effect    = "Allow"
    actions   = ["sqs:SendMessage", "sqs:GetQueueAttributes"]
    resources = [var.sqs_queue_arn]
  }
  statement {
    sid       = "PublishSessionCompleted"
    effect    = "Allow"
    actions   = ["sns:Publish"]
    resources = [var.sns_topic_arn]
  }
  statement {
    sid       = "EcrAuth"
    effect    = "Allow"
    actions   = ["ecr:GetAuthorizationToken"]
    resources = ["*"] # requerido por la API de ECR, no admite scoping a un repo
  }
  statement {
    sid       = "EcrPull"
    effect    = "Allow"
    actions   = ["ecr:BatchGetImage", "ecr:GetDownloadUrlForLayer"]
    resources = [var.auth_service_repo_arn, var.profile_service_repo_arn]
  }
}

resource "aws_iam_policy" "ec2_scoped" {
  name   = "${var.project_name}-ec2-scoped-policy"
  policy = data.aws_iam_policy_document.ec2_scoped.json
  tags   = var.tags
}

resource "aws_iam_role_policy_attachment" "ec2_scoped" {
  role       = aws_iam_role.ec2.name
  policy_arn = aws_iam_policy.ec2_scoped.arn
}

resource "aws_iam_instance_profile" "ec2" {
  name = "${var.project_name}-ec2-profile"
  role = aws_iam_role.ec2.name
}

locals {
  services = {
    auth-service = {
      subnet_id = var.public_subnet_ids[0]
      image     = var.auth_service_image
    }
    profile-service = {
      subnet_id = var.public_subnet_ids[1 % length(var.public_subnet_ids)]
      image     = var.profile_service_image
    }
  }
}

resource "aws_instance" "services" {
  for_each = local.services

  ami                         = data.aws_ami.al2023.id
  instance_type               = var.instance_type
  subnet_id                   = each.value.subnet_id
  vpc_security_group_ids      = [var.app_security_group_id]
  iam_instance_profile        = aws_iam_instance_profile.ec2.name
  associate_public_ip_address = true

  user_data = templatefile("${path.module}/user_data.sh.tpl", {
    service_name  = each.key
    image         = each.value.image
    app_port      = var.app_port
    db_endpoint   = var.db_endpoint
    bucket_id     = var.bucket_id
    sqs_queue_url = var.sqs_queue_url
    sns_topic_arn = var.sns_topic_arn
    aws_region    = data.aws_region.current.name
    ecr_registry  = var.ecr_registry
  })

  tags = merge(var.tags, { Name = "${var.project_name}-${each.key}" })
}
