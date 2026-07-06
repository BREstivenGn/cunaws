variable "project_name" {
  description = "Prefix used to name the S3 bucket"
  type        = string
}

variable "bucket_suffix" {
  description = "Random/unique suffix to guarantee global bucket name uniqueness"
  type        = string
}

variable "enable_versioning" {
  description = "Enable S3 versioning. Keep false for the free-tier demo to avoid growing storage past 5GB."
  type        = bool
  default     = false
}

variable "tags" {
  description = "Common tags applied to the bucket"
  type        = map(string)
  default     = {}
}
