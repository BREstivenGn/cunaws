# 2. Modelo de nube y soberanía de datos (Guías 3 y 8)

## 2.1 Flujo de decisión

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

## 2.2 Evaluación de criterios

| Criterio | Evaluación para CUN Tutorías P2P | Conclusión |
|---|---|---|
| Sensibilidad del dato | Perfiles de estudiantes/tutores, sesiones, pagos simulados. Media — no es dato financiero regulado (SFC) ni historia clínica. | No exige privada |
| Marco regulatorio | Ley 1581 de 2012 (Habeas Data): exige consentimiento y seguridad, **no** exige que el dato resida físicamente en Colombia. | Nube pública es viable |
| Presupuesto | Proyecto académico/piloto institucional, sin CAPEX disponible para datacenter propio. | Público (free tier) es la única opción realista |
| Elasticidad | Demanda de tutorías se dispara en semanas de parciales, es impredecible por sede. | Favorece elasticidad de nube pública sobre capacidad fija |

**Conclusión: modelo público (AWS).** Una nube híbrida o privada tendría sentido si CUN manejara datos financieros regulados o exigencia legal de residencia — no es el caso de este piloto de tutorías.

## 2.3 Elección de región

| Región | Ventaja | Desventaja |
|---|---|---|
| `us-east-1` (N. Virginia) — **elegida** | Mismos límites de free tier, mayor disponibilidad de servicios (todas las features de Lambda/RDS/SNS están ahí primero), costo por hora más bajo | Mayor latencia física a Colombia (~80-120ms) |
| `sa-east-1` (São Paulo) | Menor latencia a Colombia (~40-60ms) | Precios ~20-25% más altos en EC2/RDS, algunos servicios llegan después |

Para un piloto académico donde la latencia de un formulario web no es crítica, `us-east-1` maximiza el presupuesto free tier. Si el proyecto pasara a producción con miles de usuarios concurrentes en tiempo real, se reevaluaría `sa-east-1`.

## 2.4 Soberanía de datos — qué se guarda y dónde

- **RDS (us-east-1):** perfiles, sesiones, pagos simulados, ratings. Cifrado en reposo (`storage_encrypted = true`) y en tránsito (TLS).
- **S3 (us-east-1):** recibos de pago (PDF) y materiales de sesión. Bucket privado, bloqueo de acceso público, política que deniega tráfico sin TLS.
- Ningún dato sale de la cuenta/región de AWS; no hay transferencia a terceros países vía este stack.

Ver [03-arquitectura-red.md](03-arquitectura-red.md) para el diseño de red que aísla estos datos.
