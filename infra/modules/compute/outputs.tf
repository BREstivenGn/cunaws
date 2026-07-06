output "instance_public_ips" {
  value = { for name, inst in aws_instance.services : name => inst.public_ip }
}

output "instance_ids" {
  value = { for name, inst in aws_instance.services : name => inst.id }
}

output "ec2_role_name" {
  value = aws_iam_role.ec2.name
}
