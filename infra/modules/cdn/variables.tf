variable "project_name" {
  description = "Prefix used to name CDN resources"
  type        = string
}

variable "bucket_suffix" {
  description = "Random/unique suffix to guarantee global bucket name uniqueness"
  type        = string
}

variable "tags" {
  description = "Common tags applied to CDN resources"
  type        = map(string)
  default     = {}
}
