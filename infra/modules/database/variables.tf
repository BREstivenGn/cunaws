variable "project_name" {
  description = "Prefix used to name database resources"
  type        = string
}

variable "private_subnet_ids" {
  description = "Private subnet IDs where the RDS instance will be placed"
  type        = list(string)
}

variable "db_security_group_id" {
  description = "Security group ID that controls inbound access to the database"
  type        = string
}

variable "db_name" {
  description = "Initial database name"
  type        = string
  default     = "tutoring"
}

variable "db_username" {
  description = "Master username for the RDS instance"
  type        = string
  sensitive   = true
}

variable "db_password" {
  description = "Master password for the RDS instance. Provide via terraform.tfvars (gitignored) or TF_VAR_db_password env var, never commit it."
  type        = string
  sensitive   = true
}

variable "instance_class" {
  description = "RDS instance class. Keep db.t3.micro / db.t2.micro to stay within the 12-month free tier."
  type        = string
  default     = "db.t3.micro"
}

variable "allocated_storage" {
  description = "Storage in GB. Free tier covers up to 20GB."
  type        = number
  default     = 20
}

variable "engine_version" {
  description = "PostgreSQL engine version"
  type        = string
  default     = "16"
}

variable "tags" {
  description = "Common tags applied to database resources"
  type        = map(string)
  default     = {}
}
