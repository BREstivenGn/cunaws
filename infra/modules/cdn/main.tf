# Fallback sin CloudFront: la cuenta AWS es nueva y CloudFront requiere
# verificacion manual de AWS Support antes de poder crear distribuciones
# (AccessDenied: "Your account must be verified..."). Mientras tanto, se sirve
# el SPA directo desde S3 Static Website Hosting (HTTP, sin CDN/HTTPS). Cuando
# la cuenta quede verificada, este modulo puede volver a la version con
# CloudFront + OAC (bucket privado) sin tocar el resto del stack.

resource "aws_s3_bucket" "spa" {
  bucket = "${var.project_name}-spa-${var.bucket_suffix}"

  tags = merge(var.tags, { Name = "${var.project_name}-spa" })
}

resource "aws_s3_bucket_public_access_block" "spa" {
  bucket = aws_s3_bucket.spa.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_server_side_encryption_configuration" "spa" {
  bucket = aws_s3_bucket.spa.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_website_configuration" "spa" {
  bucket = aws_s3_bucket.spa.id

  index_document {
    suffix = "index.html"
  }

  # SPA routing: cualquier ruta que el bucket no tenga como objeto real
  # (rutas de react-router) cae a index.html.
  error_document {
    key = "index.html"
  }
}

data "aws_iam_policy_document" "spa_public_read" {
  statement {
    sid       = "PublicReadOnly"
    effect    = "Allow"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.spa.arn}/*"]

    principals {
      type        = "AWS"
      identifiers = ["*"]
    }
  }
}

resource "aws_s3_bucket_policy" "spa" {
  bucket     = aws_s3_bucket.spa.id
  policy     = data.aws_iam_policy_document.spa_public_read.json
  depends_on = [aws_s3_bucket_public_access_block.spa]
}
