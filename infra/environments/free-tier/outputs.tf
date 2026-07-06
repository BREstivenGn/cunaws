output "vpc_id" {
  value = module.network.vpc_id
}

output "ec2_public_ips" {
  description = "Public IPs of auth-service / profile-service, para probar en el navegador"
  value       = module.compute.instance_public_ips
}

output "rds_endpoint" {
  value = module.database.db_endpoint
}

output "db_password" {
  value     = random_password.db.result
  sensitive = true
}

output "s3_bucket_name" {
  value = module.storage.bucket_id
}

output "ecr_auth_service_repo_url" {
  value = module.storage.ecr_auth_service_repo_url
}

output "ecr_profile_service_repo_url" {
  value = module.storage.ecr_profile_service_repo_url
}

output "sqs_queue_url" {
  value = module.serverless.tutoring_requests_queue_url
}

output "sns_topic_arn" {
  value = module.serverless.session_events_topic_arn
}

output "iam_groups" {
  value = {
    admins     = module.iam.admins_group_name
    developers = module.iam.developers_group_name
    auditors   = module.iam.auditors_group_name
  }
}
