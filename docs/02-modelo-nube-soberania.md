# 2. Modelo de nube y soberania de datos (Guias 3 y 8)

## 2.1 Flujo de decision

```mermaid
flowchart TD
    A[Inicio: elegir modelo de nube] --> B{Sensibilidad del dato:<br/>financiero/salud critico?}
    B -- Si --> C[Considerar Privada/Hibrida]
    B -- No, datos academicos/perfil --> D{Exige la ley residencia<br/>estricta en Colombia?}
    D -- Si, mandato legal --> C
    D -- No: Habeas Data sin<br/>residencia obligatoria --> E{Presupuesto disponible}
    E -- Alto, con capex --> C
    E -- Limitado, academico --> F{Elasticidad requerida<br/>picos de parciales}
    F -- Baja, carga estable --> G[Privada podria alcanzar]
    F -- Alta, picos impredecibles --> H[Nube Publica]
    H --> I[AWS Free Tier: EC2 + S3 + RDS + Lambda]
```

(fuente editable: [diagrams/decision-flow.mmd](diagrams/decision-flow.mmd))

## 2.2 Evaluacion de criterios

| Criterio | Evaluacion para CUN Tutorias P2P | Conclusion |
|---|---|---|
| Sensibilidad del dato | Perfiles de estudiantes/tutores, sesiones, pagos simulados. Media — no es dato financiero regulado (SFC) ni historia clinica. | No exige privada |
| Marco regulatorio | Ley 1581 de 2012 (Habeas Data): exige consentimiento y seguridad, **no** exige que el dato resida fisicamente en Colombia. | Nube publica es viable |
| Presupuesto | Proyecto academico/piloto institucional, sin CAPEX disponible para datacenter propio. | Publico (free tier) es la unica opcion realista |
| Elasticidad | Demanda de tutorias se dispara en semanas de parciales, es impredecible por sede. | Favorece elasticidad de nube publica sobre capacidad fija |

**Conclusion: modelo publico (AWS).** Una nube hibrida o privada tendria sentido si CUN manejara datos financieros regulados o exigencia legal de residencia — no es el caso de este piloto de tutorias.

## 2.3 Eleccion de region

| Region | Ventaja | Desventaja |
|---|---|---|
| `us-east-1` (N. Virginia) — **elegida** | Mismos limites de free tier, mayor disponibilidad de servicios (todas las features de Lambda/RDS/SNS estan ahi primero), costo por hora mas bajo | Mayor latencia fisica a Colombia (~80-120ms) |
| `sa-east-1` (Sao Paulo) | Menor latencia a Colombia (~40-60ms) | Precios ~20-25% mas altos en EC2/RDS, algunos servicios llegan despues |

Para un piloto academico donde la latencia de un formulario web no es critica, `us-east-1` maximiza el presupuesto free tier. Si el proyecto pasara a produccion con miles de usuarios concurrentes en tiempo real, se reevaluaria `sa-east-1`.

## 2.4 Soberania de datos — que se guarda y donde

- **RDS (us-east-1):** perfiles, sesiones, pagos simulados, ratings. Cifrado en reposo (`storage_encrypted = true`) y en transito (TLS).
- **S3 (us-east-1):** recibos de pago (PDF) y materiales de sesion. Bucket privado, bloqueo de acceso publico, politica que deniega trafico sin TLS.
- Ningun dato sale de la cuenta/region de AWS; no hay transferencia a terceros paises via este stack.

Ver [03-arquitectura-red.md](03-arquitectura-red.md) para el diseno de red que aisla estos datos.
