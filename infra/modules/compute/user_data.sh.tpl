#!/bin/bash
set -euxo pipefail

dnf update -y
dnf install -y docker
systemctl enable --now docker

# Amazon Linux 2023 trae aws cli v2 preinstalado; usamos el rol de la instancia
# (ec2-role) para autenticar contra ECR, sin credenciales embebidas.
aws ecr get-login-password --region ${aws_region} | docker login --username AWS --password-stdin ${ecr_registry}

docker run -d \
  --name ${service_name} \
  --restart unless-stopped \
  -p 80:${app_port} \
  -e DB_ENDPOINT="${db_endpoint}" \
  -e S3_BUCKET="${bucket_id}" \
  -e SQS_QUEUE_URL="${sqs_queue_url}" \
  -e SNS_TOPIC_ARN="${sns_topic_arn}" \
  -e AWS_REGION="${aws_region}" \
  ${image}
