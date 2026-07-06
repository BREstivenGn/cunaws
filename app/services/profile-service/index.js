const express = require("express");
const { SQSClient, SendMessageCommand } = require("@aws-sdk/client-sqs");
const { SNSClient, PublishCommand } = require("@aws-sdk/client-sns");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const REGION = process.env.AWS_REGION || "us-east-1";
const sqs = new SQSClient({ region: REGION });
const sns = new SNSClient({ region: REGION });

// Perfiles en memoria solo para la demo. En produccion viven en RDS (tabla tutor_profiles),
// ya conectado via DB_ENDPOINT/DB_NAME/DB_USERNAME/DB_PASSWORD.
const tutors = [
  { id: "t1", name: "Camila R.", subjects: ["calculo", "algebra"], rating: 4.8, available: true },
  { id: "t2", name: "Andres P.", subjects: ["programacion", "bases-de-datos"], rating: 4.6, available: true },
];

app.get("/health", (_req, res) => res.json({ status: "ok", service: "profile-service" }));

app.get("/tutors", (_req, res) => res.json(tutors));

// Estudiante pide tutoria: se encola en SQS, matching-lambda la procesa async
// (desacople EC2 <-> Lambda, ver docs/05-modernizacion-microservicios.md).
app.post("/tutoring-requests", async (req, res) => {
  const { studentId, subject } = req.body;
  if (!studentId || !subject) {
    return res.status(400).json({ error: "studentId y subject son requeridos" });
  }
  await sqs.send(
    new SendMessageCommand({
      QueueUrl: process.env.SQS_QUEUE_URL,
      MessageBody: JSON.stringify({ studentId, subject, requestedAt: new Date().toISOString() }),
    })
  );
  res.status(202).json({ status: "encolado", studentId, subject });
});

// Tutor/estudiante marca la sesion como completada: publica evento a SNS,
// reputation-lambda lo consume (filtro event_type=session_completed) y actualiza ratings.
app.post("/sessions/:id/complete", async (req, res) => {
  const { id } = req.params;
  const { studentId, tutorId, studentRating, tutorRating } = req.body;
  await sns.send(
    new PublishCommand({
      TopicArn: process.env.SNS_TOPIC_ARN,
      Message: JSON.stringify({ sessionId: id, studentId, tutorId, studentRating, tutorRating }),
      MessageAttributes: {
        event_type: { DataType: "String", StringValue: "session_completed" },
      },
    })
  );
  res.json({ status: "evento publicado", sessionId: id });
});

app.listen(PORT, () => console.log(`profile-service escuchando en puerto ${PORT}`));
