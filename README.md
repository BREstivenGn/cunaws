# CUN — Plataforma de Tutorias P2P (Proyecto Integrador Cloud Computing INGS0774)

Arquitectura cloud-native en AWS (cuenta free tier) para una plataforma de tutorias entre pares estilo Uber: matching automatico estudiante-tutor, pago simulado por sesion y reputacion de ambas partes. Ver [docs/](docs/) para la justificacion completa (modelo de nube, red, seguridad, modernizacion).

## Estructura

```
infra/    Terraform: red, IAM, storage, base de datos, computo, serverless
app/      Codigo de los microservicios (auth-service, profile-service) y de los Lambdas
docs/     Justificacion de arquitectura por guia del curso, con diagramas
```

## Requisitos previos

- Cuenta AWS (free tier), con un usuario/rol con permisos para crear VPC/EC2/RDS/S3/ECR/Lambda/IAM.
- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) instalado y configurado (`aws configure`).
- Terraform >= 1.6 (ya lo tenes instalado en esta maquina).
- Docker Desktop corriendo (para construir las imagenes de `auth-service` y `profile-service`).
- Python 3.12 y `pip` (para vendorear las dependencias de los Lambdas antes del `apply`).

**Nunca compartas tu Access Key/Secret Key de AWS por chat ni las commitees.** `aws configure` las guarda localmente en `~/.aws/credentials`.

Las imagenes se publican en **ECR** (dentro de tu misma cuenta AWS, Terraform crea los repos) — no hace falta cuenta de Docker Hub. Por eso el despliegue se hace en **dos `apply`**: uno parcial que crea red/IAM/storage/DB/serverless (y los repos ECR vacios), despues se pushean las imagenes, y un segundo `apply` completo que crea las EC2 (que ya encuentran la imagen lista para pullear en su primer boot).

## Paso 1 — Vendorear dependencias de los Lambdas

Terraform empaqueta el `.zip` de cada Lambda con lo que encuentre en su carpeta — hay que instalar las dependencias ahi antes del `apply`:

```bash
bash app/services/matching-lambda/build.sh
bash app/services/payments-lambda/build.sh
bash app/services/reputation-lambda/build.sh
```

## Paso 2 — Configurar variables de Terraform

```bash
cd infra/environments/free-tier
cp terraform.tfvars.example terraform.tfvars
```

No hace falta tocar nada de imagenes ahi — quedan resueltas automaticamente contra los repos ECR que crea `module.storage`.

## Paso 3 — Apply parcial (crea red, IAM, storage, RDS, serverless y los repos ECR)

```bash
terraform init
terraform apply -target=module.network -target=module.iam -target=module.storage -target=module.database -target=module.serverless
```

## Paso 4 — Construir y publicar las imagenes a ECR

```bash
# Login a ECR (usa las credenciales de aws configure)
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin $(terraform output -raw ecr_auth_service_repo_url | cut -d/ -f1)

cd ../../../app/services/auth-service
docker build -t $(cd ../../../infra/environments/free-tier && terraform output -raw ecr_auth_service_repo_url):latest .
docker push $(cd ../../../infra/environments/free-tier && terraform output -raw ecr_auth_service_repo_url):latest

cd ../profile-service
docker build -t $(cd ../../../infra/environments/free-tier && terraform output -raw ecr_profile_service_repo_url):latest .
docker push $(cd ../../../infra/environments/free-tier && terraform output -raw ecr_profile_service_repo_url):latest

cd ../../../infra/environments/free-tier
```

## Paso 5 — Apply completo (crea las EC2, que ya pullean la imagen publicada)

```bash
terraform apply
```

Al terminar, `terraform output` te da las IPs publicas de los EC2, el endpoint de RDS, el bucket S3, la cola SQS y el topico SNS. La contrasena de RDS es sensible: `terraform output db_password`.

## Paso 6 — Cargar el esquema en RDS

RDS vive en subred privada — no es alcanzable desde tu laptop. Hay que conectarse a traves de una de las instancias EC2 (que si estan en la VPC) usando **SSM Session Manager** (sin SSH, sin puerto 22 abierto):

```bash
# Buscar el instance-id de una de las instancias (auth-service o profile-service)
aws ec2 describe-instances --filters "Name=tag:Name,Values=cun-tutoring-auth-service" --query "Reservations[].Instances[].InstanceId" --output text

# Conectarse via SSM
aws ssm start-session --target <instance-id>

# Dentro de la sesion: instalar psql y correr el schema
sudo dnf install -y postgresql15
psql "host=<rds_endpoint_sin_puerto> port=5432 dbname=tutoring user=cunadmin password=<db_password_del_output>" -f -
# (pegar el contenido de infra/environments/free-tier/schema.sql, o subirlo antes via S3 y descargarlo con aws s3 cp)
```

## Paso 7 — Probar el flujo end-to-end

```bash
# IP publica de profile-service (ver terraform output ec2_public_ips)
curl http://<ip-profile-service>/tutors

curl -X POST http://<ip-profile-service>/tutoring-requests \
  -H "Content-Type: application/json" \
  -d '{"studentId": "s1", "subject": "calculo"}'
# -> 202, el mensaje queda en SQS. matching-lambda lo procesa en segundos.

curl -X POST http://<ip-profile-service>/sessions/<session-id>/complete \
  -H "Content-Type: application/json" \
  -d '{"studentId": "s1", "tutorId": "t1", "studentRating": 5, "tutorRating": 5}'
# -> reputation-lambda actualiza el rating en RDS
```

Revisa en CloudWatch Logs (`/aws/lambda/cun-tutoring-matching`, etc.) que cada Lambda se disparo correctamente — eso es la evidencia que sirve para el video.

## Destruir todo (importante para no seguir gastando free tier)

```bash
cd infra/environments/free-tier
terraform destroy
```

## Checklist free tier — que NO tocar

- [ ] No cambiar `instance_type` de EC2 a algo distinto de `t3.micro`/`t2.micro`.
- [ ] No agregar NAT Gateway, ALB ni Client VPN a ningun modulo.
- [ ] No subir `allocated_storage` de RDS por encima de 20GB ni activar `multi_az`.
- [ ] Los repos ECR guardan solo la ultima imagen (lifecycle policy) — no acumular tags viejos manualmente.
- [ ] El VPC Interface Endpoint de SNS **si tiene costo** (~$0.01/h, ~$0.24 en 16h de prueba) — es el unico componente de red fuera de free tier, necesario para que `matching-lambda` (subred privada) pueda publicar eventos.
- [ ] No dejar el stack corriendo mas de lo necesario para grabar el video — `terraform destroy` cuando termines.
- [ ] Revisar el [Billing Dashboard](https://console.aws.amazon.com/billing) de AWS despues del primer `apply` para confirmar $0.

## Documentacion de arquitectura

1. [docs/01-justificacion-migracion.md](docs/01-justificacion-migracion.md) — Guia 1
2. [docs/02-modelo-nube-soberania.md](docs/02-modelo-nube-soberania.md) — Guias 3, 8
3. [docs/03-arquitectura-red.md](docs/03-arquitectura-red.md) — Guias 2, 4
4. [docs/04-seguridad-iam.md](docs/04-seguridad-iam.md) — Guia 5
5. [docs/05-modernizacion-microservicios.md](docs/05-modernizacion-microservicios.md) — Guia 7
6. [docs/06-tour-consola-aws.md](docs/06-tour-consola-aws.md) — checklist para mostrar todo lo desplegado en la consola AWS durante el video

## Explicacion del codigo, carpeta por carpeta (nivel principiante en AWS)

- [infra.md](infra.md) — Terraform: que es cada servicio AWS usado y como esta configurado en los 2 stacks
- [app.md](app.md) — el codigo que corre adentro de esa infraestructura (microservicios, Lambdas)
- [frontend.md](frontend.md) — la web en React que ve el estudiante
- [ui-kit.md](ui-kit.md) — la libreria de componentes visuales que reusa el frontend

El guion del video se define en una etapa posterior, fuera del alcance de este entregable.
