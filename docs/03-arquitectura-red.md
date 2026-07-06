# 3. Arquitectura de red (Guías 2 y 4)

## 3.1 Diagrama de VPC

```mermaid
flowchart TB
    Internet((Internet))

    subgraph VPC["VPC 10.0.0.0/16"]
        IGW[Internet Gateway]

        subgraph AZ1["AZ 1"]
            PubSub1["Subred publica<br/>10.0.0.0/24"]
            PrivSub1["Subred privada<br/>10.0.10.0/24"]
            EC2Auth["EC2 t3.micro<br/>auth-service"]
        end

        subgraph AZ2["AZ 2"]
            PubSub2["Subred publica<br/>10.0.1.0/24"]
            PrivSub2["Subred privada<br/>10.0.11.0/24"]
            EC2Profile["EC2 t3.micro<br/>profile-service"]
        end

        RDS[("RDS Postgres<br/>db.t3.micro")]
        LambdaENI["ENIs Lambda<br/>matching/payments/reputation"]
        S3EP["VPC Endpoint<br/>Gateway a S3"]
    end

    S3[(S3 bucket<br/>recibos/materiales)]

    Internet -->|80/3000| IGW
    IGW --> PubSub1 --> EC2Auth
    IGW --> PubSub2 --> EC2Profile
    EC2Auth -. SG app-sg .-> RDS
    EC2Profile -. SG app-sg .-> RDS
    PrivSub1 --- RDS
    PrivSub2 --- LambdaENI
    LambdaENI -. SG lambda-sg .-> RDS
    LambdaENI --> S3EP --> S3
    EC2Auth -. SSM Session Manager .-> Internet
```

(fuente editable: [diagrams/network.mmd](diagrams/network.mmd))

## 3.2 Componentes

- **VPC** `10.0.0.0/16` en 2 zonas de disponibilidad (alta disponibilidad mínima sin costo extra).
- **Subredes públicas** (`10.0.0.0/24`, `10.0.1.0/24`): EC2 `auth-service` y `profile-service`, con IP pública, alcanzables por HTTP/puerto de app.
- **Subredes privadas** (`10.0.10.0/24`, `10.0.11.0/24`): RDS y las ENIs de los Lambdas — **nunca** alcanzables directamente desde internet.
- **Internet Gateway**: única puerta de entrada/salida para las subredes públicas.
- **Sin NAT Gateway**: las subredes privadas no tienen ruta 0.0.0.0/0. Un NAT Gateway cuesta ~$0.045/hora + tráfico, fuera del free tier. Como RDS no necesita salir a internet y los Lambdas solo necesitan hablar con RDS (misma VPC) y S3, no hace falta.
- **VPC Endpoint Gateway a S3** (gratis): permite que los Lambdas en subred privada lean/escriban en el bucket sin salir a internet ni necesitar NAT.
- **VPC Endpoint Interface a SNS** (~$0.01/hora, único costo no-free-tier de la red): `matching-lambda` corre en subred privada y necesita publicar en SNS (`sns.publish`) para avisarle a `payments-lambda`/`reputation-lambda` — sin salida a internet, esa llamada no tiene cómo llegar a la API pública de SNS. Se evaluó agregar NAT Gateway (~$0.045/h + tráfico, mucho más caro) contra un Interface Endpoint de un único AZ (más barato, alcanza para esta demo). Como el endpoint activa DNS privado para todo `sns.<region>.amazonaws.com` en la VPC, `profile-service` (EC2) también lo usa para publicar `session_completed` — por eso su Security Group permite tanto `lambda-sg` como `app-sg`.

## 3.3 Decisión: VPN vs. alternativa sin costo

La guía pide diseñar "VPC/VPN segura". Evaluamos 3 opciones para el acceso administrativo a las instancias:

| Opción | Costo | Seguridad | Elegida |
|---|---|---|---|
| AWS Client VPN | ~$0.10/hora del endpoint + $0.05/hora por conexión activa. **No cubierto por free tier.** | Alta | No |
| Bastion host (EC2 con IP pública + puerto 22 abierto) | Gratis (dentro de las 750h EC2) | Media — expone puerto 22 a internet, superficie de ataque adicional | No |
| **AWS Systems Manager Session Manager** | Gratis, incluido en el agente SSM ya requerido para administrar las instancias | Alta — sin puertos entrantes abiertos, toda sesión queda auditada en CloudTrail | **Sí** |

Como este proyecto no es híbrido (no hay datacenter on-prem que conectar de forma permanente — ver [02-modelo-nube-soberania.md](02-modelo-nube-soberania.md)), una VPN site-to-site no aplica. Para acceso administrativo puntual, Session Manager da el mismo nivel de seguridad que una VPN sin su costo ni su complejidad de gestión de certificados/clientes. Esta es la justificación que reemplaza la VPN pedida por la guía.

## 3.4 Security Groups como firewall perimetral (Guía 5, aplicado a red)

| Security Group | Ingreso permitido | Origen |
|---|---|---|
| `app-sg` (EC2) | TCP 80, TCP 3000 | `0.0.0.0/0` (publico, es la capa de entrada) |
| `lambda-sg` (Lambda ENIs) | Ninguno (solo egress) | — |
| `db-sg` (RDS) | TCP 5432 | Únicamente `app-sg` y `lambda-sg` (por referencia de grupo, no por CIDR) |

Cada capa solo puede recibir tráfico de la capa inmediatamente anterior — el patrón clásico de firewall perimetral por capas, implementado sin ningún firewall físico ni NACL adicional (las SG ya son stateful y suficientes para este alcance).
