terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.4"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # Backend local a proposito: proyecto academico de un solo integrante corriendo
  # el apply, sin necesidad de estado remoto compartido (S3+DynamoDB tendria costo
  # y complejidad innecesaria para este alcance). terraform.tfstate queda gitignored.
  backend "local" {}
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = var.tags
  }
}
