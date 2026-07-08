# 4. Seguridad e IAM (Guia 5)

## 4.1 Principio de menor privilegio

Ningun rol o grupo en este proyecto usa `Action: "*"` sobre `Resource: "*"`. Cada identidad tiene acceso solo a los servicios y recursos que necesita para su funcion:

| Identidad | Tipo | Alcance | Por que |
|---|---|---|---|
| Grupo `Admins` | IAM Group (humanos) | `PowerUserAccess` (todo excepto gestion de IAM/organizacion) | Necesitan operar cualquier servicio del proyecto, pero no pueden escalar privilegios creando usuarios/roles nuevos |
| Grupo `Developers` | IAM Group (humanos) | Politica custom: EC2/S3/RDS-read/Lambda/SQS/SNS scoped, con `Deny` explicito sobre `iam:*` y `billing` | El equipo despliega y prueba, pero no toca identidad ni facturacion |
| Grupo `Auditors` | IAM Group (humanos) | `ReadOnlyAccess` (managed AWS) | Revision/cumplimiento sin poder modificar nada |
| Rol `ec2-role` | IAM Role (EC2) | `AmazonSSMManagedInstanceCore` + politica custom: `s3:GetObject/PutObject` solo sobre el bucket del proyecto, `sqs:SendMessage` solo sobre la cola del proyecto, `sns:Publish` solo sobre el topico del proyecto | Las instancias solo necesitan hablar con *su* bucket, *su* cola y *su* topico |
| Rol `lambda-role` | IAM Role (Lambda) | `AWSLambdaBasicExecutionRole` + `AWSLambdaVPCAccessExecutionRole` + politica custom: `sqs:ReceiveMessage/DeleteMessage` solo sobre la cola del proyecto, `sns:Publish` solo sobre el topico, `s3:GetObject/PutObject` solo sobre el bucket | Los 3 Lambdas comparten rol pero sus permisos ya estan acotados al minimo necesario para cualquiera de los tres |

## 4.2 Autenticacion de cuenta

- **Password policy** de cuenta: longitud minima 14, requiere mayuscula/minuscula/numero/simbolo, expira a los 90 dias, no permite reusar las ultimas 5 contrasenas.
- **MFA obligatorio** para acceso a consola (se configura manualmente por usuario tras crearlo — Terraform no puede forzar la inscripcion de un dispositivo MFA fisico/virtual, pero la politica de grupo puede *denegar* acciones si no hay MFA activo; recomendado como proximo paso).
- Ningun usuario IAM individual se crea via Terraform con contrasena embebida — los grupos quedan listos para que un Admin cree usuarios reales y sus propias credenciales.

## 4.3 Firewall perimetral (Security Groups)

Ver [03-arquitectura-red.md §3.4](03-arquitectura-red.md#34-security-groups-como-firewall-perimetral-guia-5-aplicado-a-red) para el detalle capa por capa (`app-sg` → `lambda-sg` → `db-sg`).

## 4.4 Datos sensibles

- Contrasena de RDS generada automaticamente (`random_password`, 20 caracteres) — nunca se escribe a mano ni se commitea.
- `terraform.tfstate` (contiene la contrasena en texto plano dentro del state) queda en `.gitignore` — nunca sube al repositorio.
- Bucket S3 con cifrado SSE-S3 por defecto y politica que deniega cualquier acceso sin TLS (`aws:SecureTransport = false` → Deny).
- RDS con `storage_encrypted = true`, sin acceso publico (`publicly_accessible = false`).

## 4.5 Que falta para produccion (fuera de alcance del piloto)

- Rotacion automatica de la contrasena de RDS via AWS Secrets Manager (tiene costo, ~$0.40/secreto/mes, fuera del free tier puro).
- Forzar MFA por politica (`aws:MultiFactorAuthPresent`) en las politicas de grupo.
- AWS Config / Security Hub para monitoreo continuo de compliance (no estan en free tier siempre-on).
