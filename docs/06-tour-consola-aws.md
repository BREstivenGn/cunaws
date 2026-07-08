# 6. Tour visual por la consola AWS

Checklist para grabar el video: entrar a cada URL (ya con la region `us-east-1` seleccionada), buscar el recurso por el nombre exacto indicado, y mostrar los 2-4 puntos sugeridos. Orden pensado para contar una historia: primero la red (lo invisible), despues computo y datos, al final lo que ve el usuario.

> Todas las URLs asumen sesion iniciada en la cuenta AWS `470914318274`, region **us-east-1 (N. Virginia)**. Si la consola pide elegir region, seleccionar `us-east-1` en el selector arriba a la derecha antes de nada.

---

## Stack viejo (`infra/environments/free-tier`)

### 1. VPC — la red privada
🔗 https://us-east-1.console.aws.amazon.com/vpcconsole/home?region=us-east-1#VpcDetails:VpcId=vpc-0a499a48b7fa06c82

- Pestana **"Resource map"**: mostrar las 2 subredes publicas + 2 privadas, la Internet Gateway, y las route tables.
- Senalar que las subredes privadas **no tienen ruta 0.0.0.0/0** (por eso no hay salida directa a internet — explicado en [`infra.md §4.1`](../infra.md)).
- Mostrar los 2 VPC Endpoints (S3 gateway + SNS interface) en la seccion "Endpoints".

### 2. Security Groups — el portero de cada capa
🔗 https://us-east-1.console.aws.amazon.com/ec2/home?region=us-east-1#SecurityGroups:v=3

- Buscar `cun-tutoring-app-sg`, `cun-tutoring-lambda-sg`, `cun-tutoring-db-sg`.
- Abrir "Inbound rules" de `db-sg`: mostrar que solo acepta trafico desde `app-sg` y `lambda-sg` (por Security Group, no por IP) — la explicacion de "capas" esta en [`infra.md §4.1`](../infra.md).

### 3. EC2 — los 2 microservicios corriendo
🔗 https://us-east-1.console.aws.amazon.com/ec2/home?region=us-east-1#Instances:

- Buscar `cun-tutoring-auth-service` y `cun-tutoring-profile-service` — estado debe decir **Running**.
- Clic en una instancia → pestana "User data" (abajo, en Details): mostrar el script que instalo Docker y bajo la imagen.
- Anotar la IP publica (`IPv4 Public IP`) — es la misma que se usa para probar `curl http://<ip>/health`.

### 4. RDS — la base de datos
🔗 https://us-east-1.console.aws.amazon.com/rds/home?region=us-east-1#database:id=cun-tutoring-db;is-cluster=false

- Estado **Available**.
- Seccion "Connectivity & security": mostrar que **no** es "Publicly accessible" y que vive en subred privada.
- Seccion "Configuration": motor Postgres, clase `db.t3.micro` (free tier).

### 5. ECR — las imagenes Docker
🔗 https://us-east-1.console.aws.amazon.com/ecr/repositories?region=us-east-1

- Buscar `cun-tutoring-auth-service` y `cun-tutoring-profile-service`.
- Entrar a uno → mostrar la imagen con tag `latest` y su fecha de push.

### 6. Lambda — matching / payments / reputation
🔗 https://us-east-1.console.aws.amazon.com/lambda/home?region=us-east-1#/functions

- Buscar `cun-tutoring-matching`, `cun-tutoring-payments`, `cun-tutoring-reputation`.
- Entrar a `cun-tutoring-matching` → pestana **"Code"**: mostrar el `handler.py` real.
- Pestana **"Monitor" → "View CloudWatch logs"**: mostrar invocaciones reales (si se probo el flujo antes).

### 7. SQS — la cola de pedidos de tutoria
🔗 https://us-east-1.console.aws.amazon.com/sqs/v2/home?region=us-east-1#/queues

- Buscar `cun-tutoring-tutoring-requests` (la cola) y `cun-tutoring-tutoring-requests-dlq` (la dead-letter queue).
- Pestana "Monitoring": mostrar el grafico de mensajes enviados/recibidos.

### 8. SNS — el tablon de eventos
🔗 https://us-east-1.console.aws.amazon.com/sns/v3/home?region=us-east-1#/topics

- Buscar `cun-tutoring-session-events`.
- Entrar → pestana "Subscriptions": mostrar las 2 suscripciones (payments, reputation) y sus **filter policies** distintos (`event_type=matched` vs `event_type=session_completed`).

### 9. CloudWatch Logs — evidencia de que todo corrio
🔗 https://us-east-1.console.aws.amazon.com/cloudwatch/home?region=us-east-1#logsV2:log-groups

- Buscar `/aws/lambda/cun-tutoring-matching` (y payments/reputation).
- Abrir el log stream mas reciente: mostrar las lineas de ejecucion real como prueba de que el Lambda corrio.

### 10. IAM — quien puede hacer que
🔗 https://us-east-1.console.aws.amazon.com/iam/home#/groups

- Buscar los 3 grupos: `cun-tutoring-admins`, `cun-tutoring-developers`, `cun-tutoring-auditors`.
- Entrar a `developers` → pestana "Permissions": mostrar que tiene una politica acotada (no `AdministratorAccess`).

---

## Stack nuevo (`infra/environments/frontend`)

### 11. DynamoDB — tutores y sesiones
🔗 https://us-east-1.console.aws.amazon.com/dynamodbv2/home?region=us-east-1#table?name=cun-tutoring-web-app

- Pestana **"Explore table items"**: mostrar los items `TUTOR#t1`...`TUTOR#t8` y `SESSION#demo-...`.
- Senalar la clave compuesta `PK`/`SK` y el indice `GSI1` (pestana "Indexes") que permite buscar sesiones por estudiante.

### 12. Lambda — API de tutorias (Node)
🔗 https://us-east-1.console.aws.amazon.com/lambda/home?region=us-east-1#/functions/cun-tutoring-web-api

- Pestana "Code": mostrar `handler.js` (rutea por `event.routeKey`).
- Pestana "Configuration → Permissions": mostrar el rol IAM acotado a DynamoDB.
- Confirmar que **no** tiene VPC configurada (Configuration → VPC: "No VPC").

### 13. API Gateway — la puerta HTTP
🔗 https://us-east-1.console.aws.amazon.com/apigateway/main/apis?region=us-east-1

- Buscar `cun-tutoring-web-http-api`.
- Pestana "Routes": mostrar las 4 rutas (`GET /tutors`, `POST /tutoring-requests`, `GET /sessions`, `POST /sessions/{id}/complete`).
- Copiar el "Invoke URL" y probarlo en el navegador con `/tutors` al final.

### 14. S3 — el sitio web del frontend
🔗 https://s3.console.aws.amazon.com/s3/buckets/cun-tutoring-web-spa-89381746?region=us-east-1

- Pestana "Objects": mostrar `index.html`, la carpeta `assets/`, la carpeta `fonts/`.
- Pestana "Properties" → abajo del todo, "Static website hosting": copiar el "Bucket website endpoint" — esa es la URL publica del sitio (abrirla en el navegador para la demo en vivo).

---

## Cierre sugerido

Terminar el tour volviendo a la web (paso 14, la URL del sitio) y hacer el flujo completo en vivo: login con un usuario de prueba → tutores → pedir tutoria → mis sesiones → calificar. Eso conecta todo lo mostrado en consola con la experiencia real del usuario.
