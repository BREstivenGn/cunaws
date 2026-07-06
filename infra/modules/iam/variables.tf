variable "project_name" {
  description = "Prefix used to name IAM groups and policies"
  type        = string
}

variable "tags" {
  description = "Common tags applied to taggable IAM resources"
  type        = map(string)
  default     = {}
}
