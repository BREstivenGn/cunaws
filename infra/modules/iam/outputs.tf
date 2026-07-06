output "admins_group_name" {
  value = aws_iam_group.admins.name
}

output "developers_group_name" {
  value = aws_iam_group.developers.name
}

output "auditors_group_name" {
  value = aws_iam_group.auditors.name
}
