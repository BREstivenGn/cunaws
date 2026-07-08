resource "random_id" "bucket_suffix" {
  byte_length = 4
}

module "cdn" {
  source = "../../modules/cdn"

  project_name  = var.project_name
  bucket_suffix = random_id.bucket_suffix.hex
  tags          = var.tags
}

module "dynamodb" {
  source = "../../modules/dynamodb"

  project_name = var.project_name
  tags         = var.tags
}

module "api" {
  source = "../../modules/api"

  project_name        = var.project_name
  lambda_source_dir   = "${path.root}/../../../app/services-web/tutoring-api-lambda"
  dynamodb_table_arn  = module.dynamodb.table_arn
  dynamodb_table_name = module.dynamodb.table_name
  allowed_cors_origin = module.cdn.site_url
  tags                = var.tags
}
