# Gestion de identidad a nivel cuenta (Guia 5): 3 grupos con permisos por rol,
# minimo privilegio para Developers, solo lectura para Auditors.
# Los roles de ejecucion especificos (EC2 instance role, Lambda execution role)
# viven junto a los modulos compute/serverless porque su alcance depende
# directamente de los recursos que esos modulos crean (bucket, cola, topico).

resource "aws_iam_account_password_policy" "this" {
  minimum_password_length        = 14
  require_lowercase_characters   = true
  require_uppercase_characters   = true
  require_numbers                = true
  require_symbols                = true
  allow_users_to_change_password = true
  max_password_age               = 90
  password_reuse_prevention      = 5
}

resource "aws_iam_group" "admins" {
  name = "${var.project_name}-admins"
}

resource "aws_iam_group" "developers" {
  name = "${var.project_name}-developers"
}

resource "aws_iam_group" "auditors" {
  name = "${var.project_name}-auditors"
}

# Admins: PowerUserAccess (todo menos gestion de IAM/organización) en vez de
# AdministratorAccess pleno, para reducir blast radius de una credencial comprometida.
resource "aws_iam_group_policy_attachment" "admins_power_user" {
  group      = aws_iam_group.admins.name
  policy_arn = "arn:aws:iam::aws:policy/PowerUserAccess"
}

# Auditors: solo lectura, para revisión/cumplimiento sin poder modificar nada.
resource "aws_iam_group_policy_attachment" "auditors_read_only" {
  group      = aws_iam_group.auditors.name
  policy_arn = "arn:aws:iam::aws:policy/ReadOnlyAccess"
}

# Developers: least-privilege acotado a los servicios que usa este proyecto
# (EC2, S3, RDS, Lambda, SQS, SNS), sin acceso a IAM ni billing.
data "aws_iam_policy_document" "developers" {
  statement {
    sid    = "ProjectServiceAccess"
    effect = "Allow"
    actions = [
      "ec2:Describe*",
      "ec2:RunInstances",
      "ec2:StartInstances",
      "ec2:StopInstances",
      "ec2:TerminateInstances",
      "ec2:CreateTags",
      "s3:GetObject",
      "s3:PutObject",
      "s3:ListBucket",
      "rds:Describe*",
      "lambda:GetFunction",
      "lambda:InvokeFunction",
      "lambda:UpdateFunctionCode",
      "sqs:SendMessage",
      "sqs:ReceiveMessage",
      "sqs:GetQueueAttributes",
      "sns:Publish",
      "logs:GetLogEvents",
      "logs:DescribeLogGroups",
      "logs:DescribeLogStreams",
    ]
    resources = ["*"]
  }
  statement {
    sid       = "DenyIamAndBilling"
    effect    = "Deny"
    actions   = ["iam:*", "organizations:*", "account:*", "aws-portal:*"]
    resources = ["*"]
  }
}

resource "aws_iam_policy" "developers" {
  name        = "${var.project_name}-developers-policy"
  description = "Least-privilege para el equipo de desarrollo: servicios del proyecto, sin IAM ni billing"
  policy      = data.aws_iam_policy_document.developers.json
  tags        = var.tags
}

resource "aws_iam_group_policy_attachment" "developers_scoped" {
  group      = aws_iam_group.developers.name
  policy_arn = aws_iam_policy.developers.arn
}
