# Corazon event-driven de la plataforma: SQS desacopla la creacion de la
# solicitud de tutoria (EC2) del matching (Lambda); SNS distribuye el evento
# de "match" y "sesion completada" a payments-lambda y reputation-lambda
# via filter policies, sin que ninguno de los dos conozca al otro.

resource "aws_sqs_queue" "tutoring_requests_dlq" {
  name = "${var.project_name}-tutoring-requests-dlq"
  tags = merge(var.tags, { Name = "${var.project_name}-tutoring-requests-dlq" })
}

resource "aws_sqs_queue" "tutoring_requests" {
  name                       = "${var.project_name}-tutoring-requests"
  visibility_timeout_seconds = 30
  message_retention_seconds  = 86400

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.tutoring_requests_dlq.arn
    maxReceiveCount     = 3
  })

  tags = merge(var.tags, { Name = "${var.project_name}-tutoring-requests" })
}

resource "aws_sns_topic" "session_events" {
  name = "${var.project_name}-session-events"
  tags = merge(var.tags, { Name = "${var.project_name}-session-events" })
}

# --- IAM: rol compartido por los 3 lambdas, permisos acotados a los recursos del proyecto ---

resource "aws_iam_role" "lambda" {
  name = "${var.project_name}-lambda-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = merge(var.tags, { Name = "${var.project_name}-lambda-role" })
}

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# Necesario porque los lambdas viven en subred privada (para llegar a RDS): permite crear/gestionar ENIs.
resource "aws_iam_role_policy_attachment" "lambda_vpc" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

data "aws_iam_policy_document" "lambda_scoped" {
  statement {
    sid       = "ConsumeTutoringRequests"
    effect    = "Allow"
    actions   = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"]
    resources = [aws_sqs_queue.tutoring_requests.arn]
  }
  statement {
    sid       = "PublishSessionEvents"
    effect    = "Allow"
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.session_events.arn]
  }
  statement {
    sid       = "ReceiptsAndMaterials"
    effect    = "Allow"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["${var.bucket_arn}/*"]
  }
}

resource "aws_iam_policy" "lambda_scoped" {
  name   = "${var.project_name}-lambda-scoped-policy"
  policy = data.aws_iam_policy_document.lambda_scoped.json
  tags   = var.tags
}

resource "aws_iam_role_policy_attachment" "lambda_scoped" {
  role       = aws_iam_role.lambda.name
  policy_arn = aws_iam_policy.lambda_scoped.arn
}

locals {
  lambda_env = {
    DB_ENDPOINT   = var.db_endpoint
    DB_NAME       = var.db_name
    DB_USERNAME   = var.db_username
    DB_PASSWORD   = var.db_password
    S3_BUCKET     = var.bucket_id
    SNS_TOPIC_ARN = aws_sns_topic.session_events.arn
  }
}

# --- matching-lambda: disparado por SQS ---

data "archive_file" "matching" {
  type        = "zip"
  source_dir  = var.matching_lambda_source_dir
  output_path = "${path.module}/.build/matching-lambda.zip"
}

resource "aws_lambda_function" "matching" {
  function_name    = "${var.project_name}-matching"
  role             = aws_iam_role.lambda.arn
  handler          = "handler.handler"
  runtime          = "python3.12"
  timeout          = 15
  memory_size      = 128
  filename         = data.archive_file.matching.output_path
  source_code_hash = data.archive_file.matching.output_base64sha256

  vpc_config {
    subnet_ids         = var.private_subnet_ids
    security_group_ids = [var.lambda_security_group_id]
  }

  environment {
    variables = local.lambda_env
  }

  tags = merge(var.tags, { Name = "${var.project_name}-matching" })
}

resource "aws_lambda_event_source_mapping" "matching_from_sqs" {
  event_source_arn = aws_sqs_queue.tutoring_requests.arn
  function_name    = aws_lambda_function.matching.arn
  batch_size       = 1
}

# --- payments-lambda: disparado por SNS, filtrado a event_type=matched ---

data "archive_file" "payments" {
  type        = "zip"
  source_dir  = var.payments_lambda_source_dir
  output_path = "${path.module}/.build/payments-lambda.zip"
}

resource "aws_lambda_function" "payments" {
  function_name    = "${var.project_name}-payments"
  role             = aws_iam_role.lambda.arn
  handler          = "handler.handler"
  runtime          = "python3.12"
  timeout          = 15
  memory_size      = 128
  filename         = data.archive_file.payments.output_path
  source_code_hash = data.archive_file.payments.output_base64sha256

  vpc_config {
    subnet_ids         = var.private_subnet_ids
    security_group_ids = [var.lambda_security_group_id]
  }

  environment {
    variables = local.lambda_env
  }

  tags = merge(var.tags, { Name = "${var.project_name}-payments" })
}

resource "aws_sns_topic_subscription" "payments" {
  topic_arn = aws_sns_topic.session_events.arn
  protocol  = "lambda"
  endpoint  = aws_lambda_function.payments.arn

  filter_policy = jsonencode({ event_type = ["matched"] })
}

resource "aws_lambda_permission" "payments_from_sns" {
  statement_id  = "AllowSNSInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.payments.function_name
  principal     = "sns.amazonaws.com"
  source_arn    = aws_sns_topic.session_events.arn
}

# --- reputation-lambda: disparado por SNS, filtrado a event_type=session_completed ---

data "archive_file" "reputation" {
  type        = "zip"
  source_dir  = var.reputation_lambda_source_dir
  output_path = "${path.module}/.build/reputation-lambda.zip"
}

resource "aws_lambda_function" "reputation" {
  function_name    = "${var.project_name}-reputation"
  role             = aws_iam_role.lambda.arn
  handler          = "handler.handler"
  runtime          = "python3.12"
  timeout          = 15
  memory_size      = 128
  filename         = data.archive_file.reputation.output_path
  source_code_hash = data.archive_file.reputation.output_base64sha256

  vpc_config {
    subnet_ids         = var.private_subnet_ids
    security_group_ids = [var.lambda_security_group_id]
  }

  environment {
    variables = local.lambda_env
  }

  tags = merge(var.tags, { Name = "${var.project_name}-reputation" })
}

resource "aws_sns_topic_subscription" "reputation" {
  topic_arn = aws_sns_topic.session_events.arn
  protocol  = "lambda"
  endpoint  = aws_lambda_function.reputation.arn

  filter_policy = jsonencode({ event_type = ["session_completed"] })
}

resource "aws_lambda_permission" "reputation_from_sns" {
  statement_id  = "AllowSNSInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.reputation.function_name
  principal     = "sns.amazonaws.com"
  source_arn    = aws_sns_topic.session_events.arn
}
