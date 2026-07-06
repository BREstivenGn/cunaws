# 5. Modernización: monolito → microservicios/serverless (Guía 7)

## 5.1 Antes / Después

```mermaid
flowchart LR
    subgraph Antes["ANTES: Monolito on-prem"]
        M["Sistema de Bienestar<br/>(un solo servidor)<br/>- Login<br/>- Perfiles<br/>- Matching manual<br/>- Sin pagos formales<br/>- Sin reputacion"]
    end

    subgraph Despues["DESPUES: Microservicios + Serverless"]
        Auth["auth-service<br/>(EC2 + Docker)"]
        Profile["profile-service<br/>(EC2 + Docker)"]
        Queue[["SQS<br/>tutoring-requests"]]
        Matching["matching-lambda<br/>(Lambda)"]
        Topic{{"SNS<br/>session-events"}}
        Payments["payments-lambda<br/>(Lambda)"]
        Reputation["reputation-lambda<br/>(Lambda)"]

        Profile --> Queue --> Matching
        Matching -->|event_type=matched| Topic
        Topic --> Payments
        Profile -->|sesion completada| Topic
        Topic -->|event_type=session_completed| Reputation
    end

    Antes -.migracion.-> Despues
```

(fuente editable: [diagrams/before-after.mmd](diagrams/before-after.mmd))

## 5.2 Por qué este split y no otro

| Servicio | Dónde corre | Por qué ahí |
|---|---|---|
| `auth-service` | EC2 (contenedor Docker, siempre-on) | Carga constante — cada request de login. Un Lambda "en frío" agregaría latencia innecesaria a algo tan frecuente, y 750h/mes de EC2 free tier lo cubren de sobra. |
| `profile-service` | EC2 (contenedor Docker, siempre-on) | Igual razón: listar tutores y crear solicitudes es tráfico constante durante horario académico. |
| `matching-lambda` | **Lambda**, disparado por SQS | Carga event-driven y esporádica (solo corre cuando alguien pide tutoría). Pagar por EC2 24/7 para esto sería desperdiciar free tier; Lambda cobra por invocación (1M gratis/mes cubre de sobra el piloto). |
| `payments-lambda` | **Lambda**, disparado por SNS (`event_type=matched`) | Mismo razonamiento: procesar un pago es un evento puntual, no un servicio que deba estar escuchando 24/7. |
| `reputation-lambda` | **Lambda**, disparado por SNS (`event_type=session_completed`) | Actualizar un rating al cerrar una sesión es, otra vez, un evento puntual. |

## 5.3 El patrón central: desacople vía colas/eventos

`profile-service` (EC2) **no llama directamente** a `matching-lambda`. En vez de eso:

1. `profile-service` recibe `POST /tutoring-requests` y solo **encola** el mensaje en SQS (`tutoring-requests`). Responde `202 Accepted` de inmediato.
2. `matching-lambda` consume la cola quien y cuando puede, sin que `profile-service` tenga que esperar ni saber si el Lambda está caído, ocupado o escalando.
3. Al encontrar tutor, `matching-lambda` publica un evento en SNS (`session-events`, `event_type=matched`).
4. `payments-lambda` está suscrito a ese tópico **filtrado** por `event_type=matched` — ni sabe que existe `reputation-lambda`, ni le importa.
5. Cuando la sesión termina, `profile-service` publica otro evento (`event_type=session_completed`) al mismo tópico. `reputation-lambda`, suscrito con su propio filtro, lo consume.

Este es el patrón cloud-native que reemplaza las llamadas síncronas del monolito: si `matching-lambda` tarda o falla, el mensaje queda en la cola (con una dead-letter queue tras 3 reintentos) en vez de tumbar el request del estudiante. Cada servicio se puede desplegar, escalar y fallar de forma **independiente** — la definición misma de microservicios.

## 5.4 Rol de Docker

`auth-service` y `profile-service` se empaquetan como imágenes Docker (`Dockerfile` en cada carpeta de `app/services/`). Esto permite:

- Correrlos igual en el laptop del desarrollador (`docker-compose.yml`), en EC2, o mañana en ECS/Fargate sin reescribir código.
- Reproducibilidad: la imagen que se probó es exactamente la que corre en EC2 (`docker run` en el `user_data` de Terraform).
- Aislar dependencias de cada microservicio sin que choquen entre sí en la misma instancia.

Los 3 Lambdas no usan Docker — se empaquetan como `.zip` (código + dependencias vendored, ver `build.sh` en cada carpeta) porque el modelo de despliegue de Lambda no lo requiere para este tamaño de función, y evita el costo/latencia extra de imágenes de contenedor en Lambda.
