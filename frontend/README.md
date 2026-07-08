# CUN Tutorías — Frontend (React + CloudFront)

SPA en React 19 + Vite + Tailwind v4, reusando los componentes genéricos de [`ui-kit/`](../ui-kit) (copia local en `src/ui-kit/`, ver nota abajo). Backend propio, serverless e independiente del stack de infraestructura (`infra/environments/free-tier`): API Gateway HTTP API + 1 Lambda (Node.js) + DynamoDB. Nada de esto toca el VPC/RDS/EC2 ya desplegados.

## Requisitos

- pnpm, Node 20+
- AWS CLI configurado (mismo usuario `Terrafom` / cuenta que el resto del proyecto)
- Terraform >= 1.6

## Paso 1 — Vendorear dependencias del Lambda

```bash
bash ../app/services-web/tutoring-api-lambda/build.sh
```

## Paso 2 — Desplegar el backend (Terraform, root independiente)

```bash
cd ../infra/environments/frontend
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform apply
```

Esto crea DynamoDB, el Lambda + API Gateway, y el bucket S3 + CloudFront (vacío por ahora — recién en el paso 5 se sube el build).

## Paso 3 — Sembrar tutores de ejemplo

```bash
TABLE_NAME=$(terraform output -raw dynamodb_table_name) node ../../../app/services-web/tutoring-api-lambda/seed/seed-tutors.mjs
```

## Paso 4 — Configurar la URL de la API en el frontend

```bash
cd ../../../frontend
echo "VITE_API_BASE_URL=$(cd ../infra/environments/frontend && terraform output -raw api_endpoint)" > .env
```

## Paso 5 — Build y deploy a S3

> **Nota:** la cuenta AWS usada es nueva y CloudFront devuelve `AccessDenied:
> Your account must be verified...` hasta que AWS Support la verifique. Mientras
> tanto el sitio se sirve directo desde **S3 Static Website Hosting** (HTTP,
> sin CDN/HTTPS) — ver `infra/modules/cdn`. Cuando la cuenta esté verificada,
> se puede volver a la variante con CloudFront + OAC sin tocar el resto del
> stack.

```bash
pnpm install
pnpm build
aws s3 sync dist/ "s3://$(cd ../infra/environments/frontend && terraform output -raw s3_bucket_name)" --delete
```

## Paso 6 — Abrir la app

```bash
echo "$(cd ../infra/environments/frontend && terraform output -raw site_url)"
```

## Destruir (independiente del stack viejo)

```bash
cd ../infra/environments/frontend
terraform destroy
```

## Checklist free tier

- DynamoDB on-demand: sin capacidad que mal-configurar.
- Lambda **sin** `vpc_config` — no agregarle VPC sin razón (repetiría el costo de Interface Endpoint que ya tuvimos en el otro stack).
- CloudFront `PriceClass_100`, sin dominio/ACM custom.
- Este stack y `infra/environments/free-tier` se destruyen por separado — no comparten state.

## Nota sobre `src/ui-kit/`

Es una copia literal de `ui-kit/src/components` y `ui-kit/src/styles`, no un paquete enlazado (ui-kit no está publicado ni tiene `main`/`module`). Se parchearon `Select`, `Autocomplete` y `Rating` con props `value`/`onChange` opcionales (no existían en el original) para poder usarlos como inputs controlados — el resto de los 48 componentes está sin tocar. El `ui-kit/` original no se modificó.
