# Repos ECR para auth-service y profile-service: quedan dentro de la cuenta AWS,
# sin depender de una cuenta externa de Docker Hub. Free tier: 500MB-mes por 12 meses.
# force_delete permite `terraform destroy` limpio aunque queden imagenes adentro.

resource "aws_ecr_repository" "auth_service" {
  name                 = "${var.project_name}-auth-service"
  image_tag_mutability = "MUTABLE"
  force_delete         = true

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = merge(var.tags, { Name = "${var.project_name}-auth-service" })
}

resource "aws_ecr_repository" "profile_service" {
  name                 = "${var.project_name}-profile-service"
  image_tag_mutability = "MUTABLE"
  force_delete         = true

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = merge(var.tags, { Name = "${var.project_name}-profile-service" })
}

# Se queda solo con la ultima imagen: evita crecer de mas el storage free tier.
resource "aws_ecr_lifecycle_policy" "keep_latest_only" {
  for_each   = { auth = aws_ecr_repository.auth_service.name, profile = aws_ecr_repository.profile_service.name }
  repository = each.value

  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Mantener solo la ultima imagen"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 1
      }
      action = { type = "expire" }
    }]
  })
}
