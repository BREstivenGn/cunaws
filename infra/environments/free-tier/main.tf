data "aws_availability_zones" "available" {
  state = "available"
}

data "aws_caller_identity" "current" {}

locals {
  azs          = slice(data.aws_availability_zones.available.names, 0, 2)
  ecr_registry = "${data.aws_caller_identity.current.account_id}.dkr.ecr.${var.aws_region}.amazonaws.com"
}

resource "random_id" "bucket_suffix" {
  byte_length = 4
}

# Generada automaticamente para no tener que inventar/commitear una contraseña.
# Queda unicamente en el state local (gitignored) y en Secrets/Parameter Store
# seria el siguiente paso natural fuera del alcance free-tier de este proyecto.
resource "random_password" "db" {
  length  = 20
  special = true
  # RDS no admite '/', '@', '"' ni espacio en el master password.
  override_special = "!#$%^&*()-_=+"
}

module "network" {
  source = "../../modules/network"

  project_name       = var.project_name
  availability_zones = local.azs
  tags               = var.tags
}

module "iam" {
  source = "../../modules/iam"

  project_name = var.project_name
  tags         = var.tags
}

module "storage" {
  source = "../../modules/storage"

  project_name  = var.project_name
  bucket_suffix = random_id.bucket_suffix.hex
  tags          = var.tags
}

module "database" {
  source = "../../modules/database"

  project_name         = var.project_name
  private_subnet_ids   = module.network.private_subnet_ids
  db_security_group_id = module.network.db_security_group_id
  db_name              = var.db_name
  db_username          = var.db_username
  db_password          = random_password.db.result
  tags                 = var.tags
}

module "serverless" {
  source = "../../modules/serverless"

  project_name             = var.project_name
  private_subnet_ids       = module.network.private_subnet_ids
  lambda_security_group_id = module.network.lambda_security_group_id
  bucket_arn               = module.storage.bucket_arn
  bucket_id                = module.storage.bucket_id
  db_endpoint              = module.database.db_endpoint
  db_name                  = var.db_name
  db_username              = var.db_username
  db_password              = random_password.db.result

  matching_lambda_source_dir   = "${path.root}/../../../app/services/matching-lambda"
  payments_lambda_source_dir   = "${path.root}/../../../app/services/payments-lambda"
  reputation_lambda_source_dir = "${path.root}/../../../app/services/reputation-lambda"

  tags = var.tags
}

module "compute" {
  source = "../../modules/compute"

  project_name             = var.project_name
  public_subnet_ids        = module.network.public_subnet_ids
  app_security_group_id    = module.network.app_security_group_id
  auth_service_image       = "${module.storage.ecr_auth_service_repo_url}:${var.image_tag}"
  profile_service_image    = "${module.storage.ecr_profile_service_repo_url}:${var.image_tag}"
  auth_service_repo_arn    = module.storage.ecr_auth_service_repo_arn
  profile_service_repo_arn = module.storage.ecr_profile_service_repo_arn
  ecr_registry             = local.ecr_registry
  bucket_arn               = module.storage.bucket_arn
  bucket_id                = module.storage.bucket_id
  sqs_queue_arn            = module.serverless.tutoring_requests_queue_arn
  sqs_queue_url            = module.serverless.tutoring_requests_queue_url
  sns_topic_arn            = module.serverless.session_events_topic_arn
  db_endpoint              = module.database.db_endpoint
  tags                     = var.tags
}
