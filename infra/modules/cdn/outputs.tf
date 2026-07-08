output "bucket_name" {
  value = aws_s3_bucket.spa.id
}

output "site_url" {
  description = "URL publica del sitio (S3 Static Website Hosting, HTTP sin CDN mientras la cuenta no esta verificada para CloudFront)"
  value       = "http://${aws_s3_bucket_website_configuration.spa.website_endpoint}"
}

output "website_endpoint" {
  value = aws_s3_bucket_website_configuration.spa.website_endpoint
}
