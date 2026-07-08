# `infra/` — Infraestructura como codigo (Terraform)

## 1. ¿Que hay aca?

Todo lo que crea recursos reales en AWS para este proyecto, escrito en **Terraform** (codigo que describe infraestructura, no una app). Nada de esto es una pagina web ni un backend en si — es la "fabrica" que construye VPCs, servidores, bases de datos, colas, etc. El codigo de la aplicacion (lo que si procesa datos) vive en [`app/`](app.md) y [`frontend/`](frontend.md).

Hay **dos stacks totalmente independientes**, con su propio `terraform apply`/`destroy`, que no se tocan entre si:

| Stack | Carpeta | Que construye |
|---|---|---|
| **Backend viejo** ("free-tier") | `infra/environments/free-tier` | VPC + 2 EC2 (Docker) + RDS Postgres + 3 Lambdas + SQS + SNS + ECR + IAM |
| **Frontend nuevo** | `infra/environments/frontend` | DynamoDB + 1 Lambda + API Gateway + S3 (sitio web) |

Ambos comparten el mismo estilo de codigo: `infra/modules/*` son piezas reutilizables (una carpeta = un servicio de AWS), y `infra/environments/*` son las "recetas" que combinan esas piezas para armar cada stack completo.

## 2. Que es Terraform, explicado simple

Es como un plano de arquitecto. En vez de entrar a la consola de AWS y hacer clic en "crear servidor" a mano (lento, no repetible, facil de olvidar un paso), se escribe en archivos `.tf` que se quiere que exista ("una VPC con estas subredes", "una base de datos con esta configuracion"), y Terraform se encarga de crearlo, compararlo con lo que ya existe, y aplicar solo la diferencia. `terraform apply` = "construir esto". `terraform destroy` = "eliminar todo lo construido". `terraform plan` = "mostrar que se haria, sin tocar nada todavia".

Cada carpeta de modulo tiene 3 archivos tipicos:
- `variables.tf` — los "parametros de entrada" del modulo (ej. nombre del proyecto).
- `main.tf` — los recursos que realmente crea.
- `outputs.tf` — los "datos de salida" que otros modulos necesitan despues (ej. la IP de un servidor).

## 3. Conceptos AWS usados aca, explicados para principiante

**VPC (Virtual Private Cloud)** — una red privada propia dentro de AWS, aislada del resto de internet y de otros clientes de AWS. Es como alquilar un edificio entero en vez de compartir oficina: nadie entra si no se abre una puerta.

**Subred (Subnet)** — una VPC se divide en subredes. Las **publicas** tienen puerta a internet (ahi van los servidores que necesitan ser accedidos desde afuera). Las **privadas** no tienen esa puerta (ahi va la base de datos, que no deberia ser alcanzable desde internet jamas).

**Security Group (SG)** — el "portero" de cada recurso: una lista de reglas de que trafico entra y sale. En este proyecto hay 3 capas (`app-sg`, `lambda-sg`, `db-sg`), cada una solo deja pasar a la capa anterior — igual que un edificio con recepcion → pisos de oficina → caja fuerte, donde cada nivel exige la credencial del nivel anterior.

**IAM (Identity and Access Management)** — quien puede hacer que en tu cuenta AWS. Un **IAM Role** es un "carnet" que le das a un recurso (no a una persona) para que pueda usar otros servicios — ej. el Lambda tiene un role que le permite leer una tabla de DynamoDB, pero nada mas.

**EC2 (Elastic Compute Cloud)** — una computadora virtual alquilada por hora, corriendo un sistema operativo (aca Amazon Linux) donde instalamos Docker y corremos nuestros microservicios.

**RDS (Relational Database Service)** — una base de datos SQL (aca Postgres) administrada por AWS: no hace falta instalar Postgres a mano, AWS se encarga de backups, parches, etc.

**ECR (Elastic Container Registry)** — un "estante" privado donde se guardan imagenes Docker (el paquete que contiene la app + todo lo que necesita para correr) para que EC2 las descargue.

**Lambda** — codigo que corre **sin administrar ningun servidor** ("serverless"): se sube la funcion, AWS la ejecuta cuando algo la dispara (un mensaje en una cola, un request HTTP), y solo se paga por el tiempo que corrio.

**SQS (Simple Queue Service)** — una cola de mensajes: un servicio deja un mensaje ("pedido de tutoria") y se olvida; otro servicio lo lee cuando puede. Sirve para que dos partes del sistema no dependan una de que la otra este disponible en el mismo instante.

**SNS (Simple Notification Service)** — un tablon de anuncios: un servicio publica un evento ("sesion emparejada") y **todos** los que esten suscriptos lo reciben, cada uno filtrando lo que le interesa.

**DynamoDB** — una base de datos NoSQL (no-SQL, sin tablas relacionales clasicas) administrada, pensada para consultas simples y muy rapidas por clave — se paga por uso (`PAY_PER_REQUEST`), sin servidores que administrar.

**API Gateway** — la "recepcion" que recibe pedidos HTTP de internet (`GET /tutors`, `POST /sessions`) y los redirige a un Lambda.

**S3 (Simple Storage Service)** — almacenamiento de archivos. Aca se usa de dos formas: guardar recibos/objetos (stack viejo) y **hosting de sitio web estatico** (stack nuevo, sirve el `index.html`/JS/CSS del frontend directo).

## 4. Backend viejo — `infra/environments/free-tier`

### 4.1 `infra/modules/network`

Crea la VPC (`10.0.0.0/16`), 2 subredes publicas y 2 privadas (una de cada tipo por zona de disponibilidad, para resistir la caida de un datacenter de AWS), el Internet Gateway (la "puerta" de las publicas), y 3 Security Groups (`app`, `lambda`, `db`).

Un detalle importante que aparece en el codigo (`infra/modules/network/main.tf`): **no hay NAT Gateway**. Un NAT Gateway es lo que le daria salida a internet a las subredes privadas, pero cuesta dinero corriendo 24/7 (~$32/mes) — se evito a proposito para quedar dentro del free tier. En su lugar:
- Acceso a S3 desde subred privada → **VPC Endpoint tipo Gateway** (gratis).
- Acceso a SNS desde el Lambda de matching → **VPC Endpoint tipo Interface** (chico costo por hora, mucho mas barato que un NAT Gateway) — este fue un bug real que encontramos en produccion (el Lambda no podia publicar a SNS sin salida a internet) y se documenta en [`docs/03-arquitectura-red.md`](docs/03-arquitectura-red.md).
- Acceso administrativo a las EC2 → **SSM Session Manager** en vez de una VPN o un puerto SSH abierto (gratis, sin exponer nada a internet).

### 4.2 `infra/modules/iam`

Crea 3 **grupos** de usuarios (Admins, Developers, Auditors) con distinto nivel de permiso — el principio es "menor privilegio": nadie tiene mas acceso del que necesita para su rol. Tambien define la politica de contrasenas de la cuenta.

### 4.3 `infra/modules/storage`

Un bucket S3 privado (para recibos/materiales) y los **2 repos ECR** (`cun-tutoring-auth-service`, `cun-tutoring-profile-service`) donde se pushean las imagenes Docker antes de que las EC2 las descarguen.

### 4.4 `infra/modules/database`

La instancia RDS Postgres, en subred privada, sin IP publica, con backups automaticos minimos (para no salirse del free tier). El nombre real: `cun-tutoring-db`.

### 4.5 `infra/modules/compute`

Las 2 instancias EC2 (`auth-service`, `profile-service`). El archivo `user_data.sh.tpl` es el script que corre la primera vez que arranca cada maquina: instala Docker, se loguea contra ECR, y levanta el contenedor correspondiente.

### 4.6 `infra/modules/serverless`

Los 3 Lambdas en Python (`matching`, `payments`, `reputation`), la cola SQS (+ su dead-letter-queue para mensajes que fallan 3 veces) y el topico SNS. El flujo real: EC2 encola un pedido en SQS → `matching-lambda` lo procesa y publica en SNS → `payments-lambda` y `reputation-lambda` estan suscriptos con **filtros** distintos (`event_type=matched` / `event_type=session_completed`) asi cada uno solo recibe lo que le importa.

### 4.7 Root `infra/environments/free-tier`

Conecta todos los modulos de arriba. Tiene una particularidad: el `apply` se hace **en dos pasos** (documentado en `README.md` de la raiz) — primero todo menos las EC2, despues se buildean/pushean las imagenes Docker, y recien ahi se crean las EC2 (que ya encuentran la imagen lista para descargar en su primer arranque).

## 5. Frontend nuevo — `infra/environments/frontend`

Stack mas simple a proposito: nada de VPC, nada de EC2. Todo administrado ("serverless" + almacenamiento administrado), para no repetir el problema de costos/endpoints del stack viejo.

### 5.1 `infra/modules/dynamodb`

Una sola tabla (`cun-tutoring-web-app`), diseno "single-table" (tutores y sesiones conviven en la misma tabla, diferenciados por su clave), facturacion `PAY_PER_REQUEST` (pagas por uso, no por capacidad reservada).

### 5.2 `infra/modules/api`

Un Lambda en Node.js (`tutoring-api-lambda`, codigo real en [`app/services-web/`](app.md)) **sin `vpc_config`** — a proposito, porque solo habla con DynamoDB (que es una API publica de AWS, no necesita estar "adentro" de ninguna VPC). Adelante, un API Gateway HTTP API con 4 rutas (`GET /tutors`, `POST /tutoring-requests`, `GET /sessions`, `POST /sessions/{id}/complete`).

### 5.3 `infra/modules/cdn`

Iba a ser S3 + CloudFront (un CDN — red de distribucion que sirve el sitio rapido desde ubicaciones cercanas al usuario), pero la cuenta AWS usada es nueva y CloudFront devolvio `AccessDenied` (requiere verificacion manual de AWS Support en cuentas nuevas). Se resolvio con un fallback: **S3 Static Website Hosting** — el propio bucket S3 sirve el `index.html`/JS/CSS directo por HTTP (sin CDN ni HTTPS). El modulo queda listo para volver a la version con CloudFront apenas la cuenta se verifique.

## 6. Como se despliega

Comandos reales, documentados con mas detalle en cada README:
- Backend viejo: ver [`README.md`](README.md) de la raiz (apply en 2 pasos + build/push Docker + carga de schema SQL via SSM).
- Frontend nuevo: ver [`frontend/README.md`](frontend/README.md) (apply en 1 paso + seed de DynamoDB + build + `aws s3 sync`).

## 7. Ver en la consola AWS

Ver [`docs/06-tour-consola-aws.md`](docs/06-tour-consola-aws.md) para el checklist completo con URLs reales. De esta carpeta salen: VPC, Security Groups, EC2, RDS, ECR, Lambda (los 4), SQS, SNS, IAM, DynamoDB, API Gateway y S3.
