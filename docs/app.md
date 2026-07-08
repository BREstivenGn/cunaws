# `app/` — Codigo de la aplicacion (lo que corre adentro de la infraestructura)

## 1. ¿Que hay aca?

Si [`infra/`](infra.md) es el edificio (paredes, electricidad, seguridad), `app/` es lo que pasa **adentro**: el codigo que realmente atiende pedidos, guarda datos y toma decisiones. Hay dos sub-areas, una por cada stack:

| Carpeta | Stack | Lenguaje | Que hace |
|---|---|---|---|
| `app/services/` | Backend viejo (EC2 + Lambdas Python) | Node.js (EC2) + Python (Lambdas) | Login, perfiles de tutores, matching, pagos, reputacion |
| `app/services-web/` | Frontend nuevo (Lambda unico) | Node.js | API que usa `frontend/` (tutores, sesiones) |

## 2. Conceptos usados aca, explicados para principiante

**Microservicio** — en vez de un solo programa gigante que hace todo, se divide la app en piezas chicas, cada una con una responsabilidad (login, perfiles, matching...) que pueden desarrollarse, desplegarse y fallar por separado.

**Docker / contenedor** — un "paquete" que empaqueta tu codigo + todo lo que necesita para correr (version de Node, librerias) para que funcione igual en tu maquina y en el servidor. `Dockerfile` = la receta para construir ese paquete.

**Lambda / funcion serverless** — codigo que no vive corriendo 24/7 en un servidor: se ejecuta solo cuando algo lo dispara (un mensaje en una cola, un pedido HTTP) y AWS lo apaga cuando termina.

**Arquitectura orientada a eventos (event-driven)** — en vez de que un servicio llame directo a otro y espere la respuesta, un servicio "publica" que algo paso (un evento) y otros servicios reaccionan cuando pueden, sin bloquearse entre si. Es el patron usado entre EC2 → SQS → Lambda → SNS → Lambda en el stack viejo.

## 3. Backend viejo — `app/services/`

### 3.1 `auth-service/` (Node.js + Express, corre en EC2 via Docker)

Login/registro. Guarda usuarios en memoria (demo), devuelve un JWT (token de sesion) al loguearse. Archivo principal: `index.js`. `Dockerfile` describe como empaquetarlo.

### 3.2 `profile-service/` (Node.js + Express, corre en EC2 via Docker)

Lista tutores y recibe pedidos de tutoria. Cuando alguien pide una tutoria, **no la procesa ahi mismo** — encola un mensaje en SQS (usando `@aws-sdk/client-sqs`) y responde de inmediato. Esto es la pieza clave del patron event-driven: `profile-service` no tiene que esperar a que el matching termine.

### 3.3 `matching-lambda/` (Python)

Se dispara automaticamente cuando llega un mensaje a la cola SQS. Busca el mejor tutor disponible para la materia pedida (consulta a RDS), y si encuentra uno, publica un evento en SNS con `event_type=matched`.

### 3.4 `payments-lambda/` (Python)

Suscripto a SNS, **filtrado** para solo recibir eventos `matched`. Simula el cobro de la sesion (guarda un registro de pago en RDS).

### 3.5 `reputation-lambda/` (Python)

Suscripto a SNS, **filtrado** para solo recibir eventos `session_completed`. Actualiza el rating del tutor y del estudiante en RDS cuando una sesion se califica.

### 3.6 `build.sh` de cada Lambda

Cada carpeta Python tiene un `build.sh` que instala las dependencias (`psycopg2-binary`, el driver de Postgres) **dentro de la misma carpeta**, porque Terraform empaqueta en el `.zip` del Lambda todo lo que encuentre ahi — sin correr ese script antes del `apply`, el Lambda no tendria el driver disponible.

## 4. Frontend nuevo — `app/services-web/tutoring-api-lambda/`

Un solo Lambda en Node.js que atiende las 4 rutas del API Gateway (a diferencia del backend viejo, aca el matching es **sincrono**: la misma funcion que recibe el pedido ya devuelve el resultado, sin colas — decision tomada porque este stack ya no necesitaba repetir la demostracion de arquitectura async, y mantenia el ejemplo mas simple).

- `handler.js` — enruta segun `event.routeKey` (`GET /tutors`, `POST /tutoring-requests`, `GET /sessions`, `POST /sessions/{id}/complete`).
- `lib/dynamo.js` — conexion al cliente de DynamoDB.
- `lib/tutors.js` — listar tutores y encontrar el mejor disponible (`Scan` + filtro, dataset chico de ~8 tutores, no justifica una consulta mas compleja).
- `lib/sessions.js` — crear sesion, listar sesiones de un estudiante, marcar una sesion como completada.
- `seed/tutors.json` + `seed/demo-sessions.json` + `seed/seed-tutors.mjs` — datos de ejemplo (8 tutores + 4 sesiones demo con 2 usuarios de prueba) que se cargan una sola vez, a mano, despues del `terraform apply` — no se gestionan con Terraform porque son datos, no infraestructura.

## 5. Como se despliega / que corre

- **Backend viejo**: las imagenes de `auth-service`/`profile-service` se buildean con `docker build` y se pushean a ECR ([`infra.md §4.3`](infra.md)); los 3 Lambdas Python se empaquetan automaticamente por Terraform (`archive_file`) leyendo cada carpeta despues de correr su `build.sh`.
- **Frontend nuevo**: el Lambda Node se empaqueta igual (`archive_file`) despues de correr `app/services-web/tutoring-api-lambda/build.sh` (instala `@aws-sdk/client-dynamodb`).

Comandos exactos en [`README.md`](README.md) (backend viejo) y [`frontend/README.md`](frontend/README.md) (frontend nuevo).

## 6. Ver en la consola AWS

Ver [`docs/06-tour-consola-aws.md`](docs/06-tour-consola-aws.md). De esta carpeta salen: el codigo real que corre dentro de EC2 (Lambda no se "ve" corriendo, pero si se ve el codigo subido y sus logs de ejecucion en CloudWatch), y las 4 funciones Lambda (3 Python + 1 Node).
