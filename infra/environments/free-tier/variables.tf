variable "project_name" {
  description = "Prefix used to name every resource in this stack"
  type        = string
  default     = "cun-tutoring"
}

variable "aws_region" {
  description = "AWS region. us-east-1 keeps the same free-tier limits as any region, with the broadest service availability and lower cost than sa-east-1."
  type        = string
  default     = "us-east-1"
}

variable "image_tag" {
  description = "Tag usado para las imagenes ECR de auth-service/profile-service (debe existir ya pusheado antes del apply que crea las EC2)"
  type        = string
  default     = "latest"
}

variable "db_username" {
  description = "Master username for the RDS instance"
  type        = string
  default     = "cunadmin"
}

variable "db_name" {
  description = "Initial database name"
  type        = string
  default     = "tutoring"
}

variable "tags" {
  description = "Common tags applied to every resource"
  type        = map(string)
  default = {
    Project     = "CUN-Tutorias-P2P"
    Environment = "free-tier-demo"
    ManagedBy   = "terraform"
  }
}
