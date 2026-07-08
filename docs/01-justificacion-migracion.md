# 1. Justificacion de la migracion (Guia 1)

## 1.1 Situacion actual

CUN opera un **monolito on-premise** ("Sistema de Bienestar") que hoy coordina tutorias entre pares de forma manual (WhatsApp/Excel) para bienestar universitario. El sistema:

- Corre en un unico servidor fisico en una sede central, sin redundancia.
- No escala: en semanas de parciales, la demanda de tutoria se dispara y el proceso manual colapsa (tiempos de espera de dias).
- No tiene trazabilidad de pagos a tutores ni de reputacion — el matching depende de la memoria de un funcionario de bienestar.
- Cualquier mantenimiento o falla de hardware saca el servicio de linea sin failover.
- El costo es 100% CAPEX: servidor, licencias, mantenimiento fisico, sin importar si se usa al 10% o al 100% de su capacidad.

## 1.2 Por que migrar a la nube

| Driver | Problema on-prem | Solucion cloud |
|---|---|---|
| Escalabilidad | Servidor fijo, no absorbe picos de parciales | EC2 dimensionado + Lambda que escala a demanda sin aprovisionar nada |
| Disponibilidad | Sin redundancia, un solo punto de falla | Multiples AZ, RDS con backups automaticos |
| Costo | CAPEX fijo, se paga exista o no demanda | OPEX variable, free tier cubre la fase de piloto sin inversion inicial |
| Velocidad de entrega | Cambios requieren tocar el servidor fisico | Infraestructura como codigo (Terraform), despliegues reproducibles en minutos |
| Trazabilidad | Matching y pagos informales, sin auditoria | Base de datos relacional + eventos (SQS/SNS) con registro de cada sesion y pago |

## 1.3 Riesgos de no migrar

- Desercion estudiantil no atendida a tiempo por cuellos de botella operativos en bienestar universitario.
- Imposibilidad de escalar el programa de tutorias a mas CEAD regionales sin multiplicar personal administrativo.
- Ausencia de datos historicos (ratings, sesiones) que permitirian mejorar el programa con evidencia.

## 1.4 Beneficio esperado

Una plataforma cloud-native de tutorias P2P que matchea automaticamente estudiante-tutor, gestiona el pago de la sesion y mantiene reputacion de ambas partes, operando inicialmente dentro del **free tier de AWS** (costo marginal ≈ 0 durante los primeros 12 meses) como piloto, con una arquitectura que ya esta preparada para escalar (contenedores + serverless) si el piloto se valida.

Ver [02-modelo-nube-soberania.md](02-modelo-nube-soberania.md) para la justificacion del modelo de nube elegido.
