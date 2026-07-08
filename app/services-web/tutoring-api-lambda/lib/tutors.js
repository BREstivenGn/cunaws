const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { doc, TABLE_NAME } = require("./dynamo");

// Dataset chico (~10 tutores): un Scan+filter alcanza, no justifica una GSI
// extra por materia. Ver docs de arquitectura del frontend.
async function listTutors(subject) {
  const result = await doc.send(
    new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression: "SK = :profile",
      ExpressionAttributeValues: { ":profile": "PROFILE" },
    })
  );

  const tutors = (result.Items || []).map((item) => ({
    tutorId: item.tutorId,
    name: item.name,
    subjects: item.subjects,
    rating: item.rating,
    avatarUrl: item.avatarUrl,
    available: item.available,
  }));

  if (!subject) return tutors;
  return tutors.filter((tutor) => tutor.subjects.includes(subject));
}

async function findBestTutor(subject) {
  const candidates = (await listTutors(subject)).filter((tutor) => tutor.available);
  if (candidates.length === 0) return null;
  return candidates.reduce((best, tutor) => (tutor.rating > best.rating ? tutor : best));
}

module.exports = { listTutors, findBestTutor };
