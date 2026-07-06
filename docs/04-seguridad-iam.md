# 4. Seguridad e IAM (Guía 5)

## 4.1 Principio de menor privilegio

Ningún rol o grupo en este proyecto usa `Action: "*"` sobre `Resource: "*"`. Cada identidad tiene acceso solo a los servicios y recursos que necesita para su función:

| Identidad | Tipo | Alcance | Por qué |
|---|---|---|---|
| Grupo `Admins` | IAM Group (humanos) | `PowerUserAccess` (todo excepto gestión de IAM/organización) | Necesitan operar cualquier servicio del proyecto, pero no pueden escalar privilegios creando usuarios/roles nuevos |
| Grupo `Developers` | IAM Group (humanos) | Política custom: EC2/S3/RDS-read/Lambda/SQS/SNS scoped, con `Deny` explícito sobre `iam:*` y `billing` | El equipo despliega y prueba, pero no toca identidad ni facturación |
| Grupo `Auditors` | IAM Group (humanos) | `ReadOnlyAccess` (managed AWS) | Revisión/cumplimiento sin poder modificar nada |
| Rol `ec2-role` | IAM Role (EC2) | `AmazonSSMManagedInstanceCore` + política custom: `s3:GetObject/PutObject` solo sobre el bucket del proyecto, `sqs:SendMessage` solo sobre la cola del proyecto, `sns:Publish` solo sobre el tópico del proyecto | Las instancias solo necesitan hablar con *su* bucket, *su* cola y *su* tópico |
| Rol `lambda-role` | IAM Role (Lambda) | `AWSLambdaBasicExecutionRole` + `AWSLambdaVPCAccessExecutionRole` + política custom: `sqs:ReceiveMessage/DeleteMessage` solo sobre la cola del proyecto, `sns:Publish` solo sobre el tópico, `s3:GetObject/PutObject` solo sobre el bucket | Los 3 Lambdas comparten rol pero sus permisos ya están acotados al mínimo necesario para cualquiera de los tres |

## 4.2 Autenticación de cuenta

- **Password policy** de cuenta: longitud mínima 14, requiere mayúscula/minúscula/número/símbolo, expira a los 90 días, no permite reusar las últimas 5 contraseñas.
- **MFA obligatorio** para acceso a consola (se configura manualmente por usuario tras crearlo — Terraform no puede forzar la inscripción de un dispositivo MFA físico/virtual, pero la política de grupo puede *denegar* acciones si no hay MFA activo; recomendado como próximo paso).
- Ningún usuario IAM individual se crea vía Terraform con contraseña embebida — los grupos quedan listos para que un Admin cree usuarios reales y sus propias credenciales.

## 4.3 Firewall perimetral (Security Groups)

Ver [03-arquitectura-red.md §3.4](03-arquitectura-red.md#34-security-groups-como-firewall-perimetral-guía-5-aplicado-a-red) para el detalle capa por capa (`app-sg` → `lambda-sg` → `db-sg`).

## 4.4 Datos sensibles

- Contraseña de RDS generada automáticamente (`random_password`, 20 caracteres) — nunca se escribe a mano ni se commitea.
- `terraform.tfstate` (contiene la contraseña en texto plano dentro del state) queda en `.gitignore` — nunca sube al repositorio.
- Bucket S3 con cifrado SSE-S3 por defecto y política que deniega cualquier acceso sin TLS (`aws:SecureTransport = false` → Deny).
- RDS con `storage_encrypted = true`, sin acceso público (`publicly_accessible = false`).

## 4.5 Qué falta para producción (fuera de alcance del piloto)

- Rotación automática de la contraseña de RDS vía AWS Secrets Manager (tiene costo, ~$0.40/secreto/mes, fuera del free tier puro).
- Forzar MFA por política (`aws:MultiFactorAuthPresent`) en las políticas de grupo.
- AWS Config / Security Hub para monitoreo continuo de compliance (no están en free tier siempre-on).
