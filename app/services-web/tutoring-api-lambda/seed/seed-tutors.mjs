// Corre una sola vez, despues del `terraform apply` del root infra/environments/frontend:
//   TABLE_NAME=$(terraform output -raw dynamodb_table_name) node seed/seed-tutors.mjs
// Siembra tutores Y sesiones de demo (usuarios de prueba est-001/est-002) para
// que el laboratorio quede listo: loguearse con un usuario de prueba y mostrar.
// Idempotente: los IDs son fijos, re-correrlo sobreescribe los mismos items.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const __dirname = dirname(fileURLToPath(import.meta.url));
const tableName = process.env.TABLE_NAME;

if (!tableName) {
  console.error("Falta TABLE_NAME. Uso: TABLE_NAME=<tabla> node seed/seed-tutors.mjs");
  process.exit(1);
}

const tutors = JSON.parse(readFileSync(join(__dirname, "tutors.json"), "utf-8"));
const sessions = JSON.parse(readFileSync(join(__dirname, "demo-sessions.json"), "utf-8"));

const client = new DynamoDBClient({});
const doc = DynamoDBDocumentClient.from(client);

for (const tutor of tutors) {
  await doc.send(
    new PutCommand({
      TableName: tableName,
      Item: {
        PK: `TUTOR#${tutor.tutorId}`,
        SK: "PROFILE",
        ...tutor,
      },
    })
  );
  console.log(`Tutor sembrado: ${tutor.name}`);
}

for (const session of sessions) {
  await doc.send(
    new PutCommand({
      TableName: tableName,
      Item: {
        PK: `SESSION#${session.sessionId}`,
        SK: "META",
        GSI1PK: `STUDENT#${session.studentId}`,
        GSI1SK: `SESSION#${session.createdAt}`,
        ...session,
      },
    })
  );
  console.log(`Sesion demo sembrada: ${session.subject} (${session.studentId}, ${session.status})`);
}

console.log(`Listo: ${tutors.length} tutores y ${sessions.length} sesiones demo en ${tableName}`);
