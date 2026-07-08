variable "project_name" {
  description = "Prefix used to name the DynamoDB table"
  type        = string
}

variable "table_name_suffix" {
  description = "Suffix appended to project_name for the table name"
  type        = string
  default     = "app"
}

variable "tags" {
  description = "Common tags applied to the table"
  type        = map(string)
  default     = {}
}
