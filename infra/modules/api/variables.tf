variable "project_name" {
  description = "Prefix used to name API/Lambda resources"
  type        = string
}

variable "lambda_source_dir" {
  description = "Path to the tutoring-api-lambda source code (Node.js, node_modules already vendored via build.sh)"
  type        = string
}

variable "dynamodb_table_arn" {
  description = "ARN of the DynamoDB table this API reads/writes"
  type        = string
}

variable "dynamodb_table_name" {
  description = "Name of the DynamoDB table, injected into the Lambda as TABLE_NAME"
  type        = string
}

variable "allowed_cors_origin" {
  description = "Origin allowed by CORS (the CloudFront distribution domain), e.g. https://xxxx.cloudfront.net"
  type        = string
}

variable "tags" {
  description = "Common tags applied to API/Lambda resources"
  type        = map(string)
  default     = {}
}
