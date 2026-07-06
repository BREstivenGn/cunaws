variable "project_name" {
  description = "Prefix used to name serverless resources"
  type        = string
}

variable "private_subnet_ids" {
  description = "Private subnet IDs where Lambda ENIs are attached (to reach RDS)"
  type        = list(string)
}

variable "lambda_security_group_id" {
  description = "Security group ID attached to Lambda ENIs"
  type        = string
}

variable "bucket_arn" {
  description = "ARN of the S3 bucket lambdas can read/write (receipts, session materials)"
  type        = string
}

variable "bucket_id" {
  description = "S3 bucket name, injected into lambdas via env var"
  type        = string
}

variable "db_endpoint" {
  description = "RDS endpoint, injected into lambdas via env var"
  type        = string
}

variable "db_name" {
  description = "Database name, injected into lambdas via env var"
  type        = string
}

variable "db_username" {
  description = "Database username, injected into lambdas via env var"
  type        = string
  sensitive   = true
}

variable "db_password" {
  description = "Database password, injected into lambdas via env var"
  type        = string
  sensitive   = true
}

variable "matching_lambda_source_dir" {
  description = "Path to matching-lambda source code (Python)"
  type        = string
}

variable "payments_lambda_source_dir" {
  description = "Path to payments-lambda source code (Python)"
  type        = string
}

variable "reputation_lambda_source_dir" {
  description = "Path to reputation-lambda source code (Python)"
  type        = string
}

variable "tags" {
  description = "Common tags applied to serverless resources"
  type        = map(string)
  default     = {}
}
