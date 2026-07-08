const { randomUUID } = require("crypto");
const { PutCommand, QueryCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { doc, TABLE_NAME } = require("./dynamo");

async function createSession({ studentId, studentName, subject, tutorId, tutorName, status }) {
  const sessionId = randomUUID();
  const createdAt = new Date().toISOString();

  await doc.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `SESSION#${sessionId}`,
        SK: "META",
        GSI1PK: `STUDENT#${studentId}`,
        GSI1SK: `SESSION#${createdAt}`,
        sessionId,
        studentId,
        studentName,
        subject,
        tutorId: tutorId ?? null,
        tutorName: tutorName ?? null,
        status,
        createdAt,
      },
    })
  );

  return { sessionId, createdAt };
}

async function listSessionsByStudent(studentId) {
  const result = await doc.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: { ":pk": `STUDENT#${studentId}` },
      ScanIndexForward: false,
    })
  );

  return (result.Items || []).map((item) => ({
    sessionId: item.sessionId,
    studentId: item.studentId,
    tutorId: item.tutorId,
    tutorName: item.tutorName,
    subject: item.subject,
    status: item.status,
    studentRating: item.studentRating,
    createdAt: item.createdAt,
  }));
}

async function completeSession(sessionId, { studentRating, comment }) {
  await doc.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: `SESSION#${sessionId}`, SK: "META" },
      UpdateExpression: "SET #status = :completed, studentRating = :rating, #comment = :comment",
      ExpressionAttributeNames: { "#status": "status", "#comment": "comment" },
      ExpressionAttributeValues: {
        ":completed": "completed",
        ":rating": studentRating,
        ":comment": comment ?? null,
      },
    })
  );

  return { sessionId, status: "completed", studentRating };
}

module.exports = { createSession, listSessionsByStudent, completeSession };
