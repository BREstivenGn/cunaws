output "bucket_id" {
  value = aws_s3_bucket.tutoring_data.id
}

output "bucket_arn" {
  value = aws_s3_bucket.tutoring_data.arn
}

output "ecr_auth_service_repo_url" {
  value = aws_ecr_repository.auth_service.repository_url
}

output "ecr_profile_service_repo_url" {
  value = aws_ecr_repository.profile_service.repository_url
}

output "ecr_auth_service_repo_arn" {
  value = aws_ecr_repository.auth_service.arn
}

output "ecr_profile_service_repo_arn" {
  value = aws_ecr_repository.profile_service.arn
}
