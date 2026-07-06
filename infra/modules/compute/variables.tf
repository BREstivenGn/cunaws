variable "project_name" {
  description = "Prefix used to name compute resources"
  type        = string
}

variable "public_subnet_ids" {
  description = "Public subnet IDs, one EC2 instance per subnet/AZ"
  type        = list(string)
}

variable "app_security_group_id" {
  description = "Security group ID for the EC2 app layer"
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type. Keep t3.micro / t2.micro to stay within the 750h/month free tier."
  type        = string
  default     = "t3.micro"
}

variable "app_port" {
  description = "Port the containers expose, mapped to host port 80"
  type        = number
  default     = 3000
}

variable "auth_service_image" {
  description = "Full ECR image URI (repo_url:tag) for auth-service"
  type        = string
}

variable "profile_service_image" {
  description = "Full ECR image URI (repo_url:tag) for profile-service"
  type        = string
}

variable "auth_service_repo_arn" {
  description = "ARN of the ECR repo for auth-service, for scoped pull permissions"
  type        = string
}

variable "profile_service_repo_arn" {
  description = "ARN of the ECR repo for profile-service, for scoped pull permissions"
  type        = string
}

variable "ecr_registry" {
  description = "ECR registry hostname (<account_id>.dkr.ecr.<region>.amazonaws.com) for docker login"
  type        = string
}

variable "bucket_arn" {
  description = "ARN of the S3 bucket the EC2 instances can read/write (receipts, session materials)"
  type        = string
}

variable "sqs_queue_arn" {
  description = "ARN of the SQS queue the auth/profile services enqueue tutoring requests into"
  type        = string
}

variable "sqs_queue_url" {
  description = "URL of the SQS queue, injected into containers via env var"
  type        = string
}

variable "sns_topic_arn" {
  description = "ARN of the SNS topic used to publish session_completed events (consumed by reputation-lambda)"
  type        = string
}

variable "db_endpoint" {
  description = "RDS endpoint, injected into containers via env var"
  type        = string
}

variable "bucket_id" {
  description = "S3 bucket name, injected into containers via env var"
  type        = string
}

variable "tags" {
  description = "Common tags applied to compute resources"
  type        = map(string)
  default     = {}
}
