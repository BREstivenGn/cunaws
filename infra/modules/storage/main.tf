# Bucket unico para recibos de pago (PDF, generados por payments-lambda) y
# materiales compartidos en sesion de tutoria. Free tier: 5GB, mantenido chico
# a proposito (sin versioning por defecto, sin lifecycle a Glacier).

resource "aws_s3_bucket" "tutoring_data" {
  bucket = "${var.project_name}-tutoring-data-${var.bucket_suffix}"

  tags = merge(var.tags, { Name = "${var.project_name}-tutoring-data" })
}

resource "aws_s3_bucket_public_access_block" "tutoring_data" {
  bucket = aws_s3_bucket.tutoring_data.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "tutoring_data" {
  bucket = aws_s3_bucket.tutoring_data.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "tutoring_data" {
  bucket = aws_s3_bucket.tutoring_data.id

  versioning_configuration {
    status = var.enable_versioning ? "Enabled" : "Suspended"
  }
}

# Deniega cualquier acceso que no use TLS (buena practica minima de seguridad en transito).
data "aws_iam_policy_document" "deny_insecure_transport" {
  statement {
    sid       = "DenyInsecureTransport"
    effect    = "Deny"
    actions   = ["s3:*"]
    resources = [aws_s3_bucket.tutoring_data.arn, "${aws_s3_bucket.tutoring_data.arn}/*"]

    principals {
      type        = "AWS"
      identifiers = ["*"]
    }

    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "tutoring_data" {
  bucket = aws_s3_bucket.tutoring_data.id
  policy = data.aws_iam_policy_document.deny_insecure_transport.json
}
