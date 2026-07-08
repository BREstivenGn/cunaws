# Single-table: tutores (PK=TUTOR#{id}, SK=PROFILE) y sesiones (PK=SESSION#{id}, SK=META).
# GSI1 soporta "sesiones por estudiante" sin Scan. Facturacion on-demand:
# sin capacidad que aprovisionar/mal-configurar, encaja en el free tier siempre-on.

resource "aws_dynamodb_table" "this" {
  name         = "${var.project_name}-${var.table_name_suffix}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "PK"
  range_key    = "SK"

  attribute {
    name = "PK"
    type = "S"
  }

  attribute {
    name = "SK"
    type = "S"
  }

  attribute {
    name = "GSI1PK"
    type = "S"
  }

  attribute {
    name = "GSI1SK"
    type = "S"
  }

  global_secondary_index {
    name            = "GSI1"
    hash_key        = "GSI1PK"
    range_key       = "GSI1SK"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = false
  }

  tags = merge(var.tags, { Name = "${var.project_name}-${var.table_name_suffix}" })
}
