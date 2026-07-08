variable "project_name" {
  description = "Prefix used to name every resource in this stack"
  type        = string
  default     = "cun-tutoring-web"
}

variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "tags" {
  description = "Common tags applied to every resource"
  type        = map(string)
  default = {
    Project     = "CUN-Tutorias-P2P-Web"
    Environment = "free-tier-demo-frontend"
    ManagedBy   = "terraform"
  }
}
