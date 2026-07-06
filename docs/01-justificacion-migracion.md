# 1. Justificación de la migración (Guía 1)

## 1.1 Situación actual

CUN opera un **monolito on-premise** ("Sistema de Bienestar") que hoy coordina tutorías entre pares de forma manual (WhatsApp/Excel) para bienestar universitario. El sistema:

- Corre en un único servidor físico en una sede central, sin redundancia.
- No escala: en semanas de parciales, la demanda de tutoría se dispara y el proceso manual colapsa (tiempos de espera de días).
- No tiene trazabilidad de pagos a tutores ni de reputación — el matching depende de la memoria de un funcionario de bienestar.
- Cualquier mantenimiento o falla de hardware saca el servicio de línea sin failover.
- El costo es 100% CAPEX: servidor, licencias, mantenimiento físico, sin importar si se usa al 10% o al 100% de su capacidad.

## 1.2 Por qué migrar a la nube

| Driver | Problema on-prem | Solución cloud |
|---|---|---|
| Escalabilidad | Servidor fijo, no absorbe picos de parciales | EC2 dimensionado + Lambda que escala a demanda sin aprovisionar nada |
| Disponibilidad | Sin redundancia, un solo punto de falla | Múltiples AZ, RDS con backups automáticos |
| Costo | CAPEX fijo, se paga exista o no demanda | OPEX variable, free tier cubre la fase de piloto sin inversión inicial |
| Velocidad de entrega | Cambios requieren tocar el servidor físico | Infraestructura como código (Terraform), despliegues reproducibles en minutos |
| Trazabilidad | Matching y pagos informales, sin auditoría | Base de datos relacional + eventos (SQS/SNS) con registro de cada sesión y pago |

## 1.3 Riesgos de no migrar

- Deserción estudiantil no atendida a tiempo por cuellos de botella operativos en bienestar universitario.
- Imposibilidad de escalar el programa de tutorías a más CEAD regionales sin multiplicar personal administrativo.
- Ausencia de datos históricos (ratings, sesiones) que permitirían mejorar el programa con evidencia.

## 1.4 Beneficio esperado

Una plataforma cloud-native de tutorías P2P que matchea automáticamente estudiante-tutor, gestiona el pago de la sesión y mantiene reputación de ambas partes, operando inicialmente dentro del **free tier de AWS** (costo marginal ≈ 0 durante los primeros 12 meses) como piloto, con una arquitectura que ya está preparada para escalar (contenedores + serverless) si el piloto se valida.

Ver [02-modelo-nube-soberania.md](02-modelo-nube-soberania.md) para la justificación del modelo de nube elegido.
