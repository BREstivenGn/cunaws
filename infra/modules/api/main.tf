# API Gateway HTTP API + 1 Lambda (Node.js) sin VPC: evita repetir el problema
# de Interface Endpoints/NAT que ya tuvimos con el otro stack. Esta Lambda solo
# habla con DynamoDB (API regional publica, no necesita salir de una VPC).

resource "aws_iam_role" "lambda" {
  name = "${var.project_name}-api-lambda-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = merge(var.tags, { Name = "${var.project_name}-api-lambda-role" })
}

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "lambda_scoped" {
  statement {
    sid    = "DynamoDbAccess"
    effect = "Allow"
    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:Query",
      "dynamodb:Scan",
    ]
    resources = [var.dynamodb_table_arn, "${var.dynamodb_table_arn}/index/*"]
  }
}

resource "aws_iam_policy" "lambda_scoped" {
  name   = "${var.project_name}-api-lambda-scoped-policy"
  policy = data.aws_iam_policy_document.lambda_scoped.json
  tags   = var.tags
}

resource "aws_iam_role_policy_attachment" "lambda_scoped" {
  role       = aws_iam_role.lambda.name
  policy_arn = aws_iam_policy.lambda_scoped.arn
}

data "archive_file" "api" {
  type        = "zip"
  source_dir  = var.lambda_source_dir
  output_path = "${path.module}/.build/tutoring-api-lambda.zip"
  excludes    = ["seed"]
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/${var.project_name}-api"
  retention_in_days = 7

  tags = merge(var.tags, { Name = "${var.project_name}-api-logs" })
}

resource "aws_lambda_function" "api" {
  function_name    = "${var.project_name}-api"
  role             = aws_iam_role.lambda.arn
  handler          = "handler.handler"
  runtime          = "nodejs20.x"
  timeout          = 10
  memory_size      = 128
  filename         = data.archive_file.api.output_path
  source_code_hash = data.archive_file.api.output_base64sha256

  # Sin vpc_config a proposito: esta Lambda solo habla con DynamoDB (API
  # publica regional), no necesita ENIs ni endpoints adicionales.

  environment {
    variables = {
      TABLE_NAME = var.dynamodb_table_name
    }
  }

  depends_on = [aws_cloudwatch_log_group.api]

  tags = merge(var.tags, { Name = "${var.project_name}-api" })
}

resource "aws_apigatewayv2_api" "this" {
  name          = "${var.project_name}-http-api"
  protocol_type = "HTTP"

  cors_configuration {
    allow_origins = [var.allowed_cors_origin]
    allow_methods = ["GET", "POST", "OPTIONS"]
    allow_headers = ["content-type"]
  }

  tags = merge(var.tags, { Name = "${var.project_name}-http-api" })
}

resource "aws_apigatewayv2_integration" "lambda" {
  api_id                 = aws_apigatewayv2_api.this.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "get_tutors" {
  api_id    = aws_apigatewayv2_api.this.id
  route_key = "GET /tutors"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "post_tutoring_requests" {
  api_id    = aws_apigatewayv2_api.this.id
  route_key = "POST /tutoring-requests"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_sessions" {
  api_id    = aws_apigatewayv2_api.this.id
  route_key = "GET /sessions"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "complete_session" {
  api_id    = aws_apigatewayv2_api.this.id
  route_key = "POST /sessions/{id}/complete"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_cloudwatch_log_group" "api_gateway" {
  name              = "/aws/apigateway/${var.project_name}-http-api"
  retention_in_days = 7

  tags = merge(var.tags, { Name = "${var.project_name}-http-api-logs" })
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.this.id
  name        = "$default"
  auto_deploy = true

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.api_gateway.arn
    format = jsonencode({
      requestId               = "$context.requestId"
      routeKey                = "$context.routeKey"
      status                  = "$context.status"
      integrationErrorMessage = "$context.integrationErrorMessage"
    })
  }

  tags = merge(var.tags, { Name = "${var.project_name}-http-api-default-stage" })
}

resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.this.execution_arn}/*/*"
}
