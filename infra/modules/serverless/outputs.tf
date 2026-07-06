output "tutoring_requests_queue_arn" {
  value = aws_sqs_queue.tutoring_requests.arn
}

output "tutoring_requests_queue_url" {
  value = aws_sqs_queue.tutoring_requests.id
}

output "session_events_topic_arn" {
  value = aws_sns_topic.session_events.arn
}

output "matching_lambda_arn" {
  value = aws_lambda_function.matching.arn
}

output "payments_lambda_arn" {
  value = aws_lambda_function.payments.arn
}

output "reputation_lambda_arn" {
  value = aws_lambda_function.reputation.arn
}

output "lambda_role_name" {
  value = aws_iam_role.lambda.name
}
