output "api_endpoint" {
  value = module.api.api_endpoint
}

output "site_url" {
  value = module.cdn.site_url
}

output "s3_bucket_name" {
  value = module.cdn.bucket_name
}

output "dynamodb_table_name" {
  value = module.dynamodb.table_name
}
