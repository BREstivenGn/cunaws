const { listTutors, findBestTutor } = require("./lib/tutors");
const { createSession, listSessionsByStudent, completeSession } = require("./lib/sessions");

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  const routeKey = event.routeKey;

  try {
    if (routeKey === "GET /tutors") {
      const subject = event.queryStringParameters?.subject;
      const tutors = await listTutors(subject);
      return json(200, { tutors });
    }

    if (routeKey === "POST /tutoring-requests") {
      const body = JSON.parse(event.body || "{}");
      const { studentId, studentName, subject, notes } = body;
      if (!studentId || !studentName || !subject) {
        return json(400, { error: "studentId, studentName y subject son requeridos" });
      }

      const tutor = await findBestTutor(subject);
      if (!tutor) {
        const { sessionId } = await createSession({ studentId, studentName, subject, status: "pending" });
        return json(201, { requestId: sessionId, status: "pending" });
      }

      const { sessionId } = await createSession({
        studentId,
        studentName,
        subject,
        tutorId: tutor.tutorId,
        tutorName: tutor.name,
        status: "matched",
      });
      return json(201, {
        requestId: sessionId,
        status: "matched",
        sessionId,
        tutorId: tutor.tutorId,
        tutorName: tutor.name,
      });
    }

    if (routeKey === "GET /sessions") {
      const studentId = event.queryStringParameters?.studentId;
      if (!studentId) return json(400, { error: "studentId es requerido" });
      const sessions = await listSessionsByStudent(studentId);
      return json(200, { sessions });
    }

    if (routeKey === "POST /sessions/{id}/complete") {
      const sessionId = event.pathParameters?.id;
      const body = JSON.parse(event.body || "{}");
      if (!sessionId || typeof body.studentRating !== "number") {
        return json(400, { error: "studentRating (number) es requerido" });
      }
      const result = await completeSession(sessionId, body);
      return json(200, result);
    }

    return json(404, { error: `Ruta no encontrada: ${routeKey}` });
  } catch (err) {
    console.error(err);
    return json(500, { error: "Error interno" });
  }
};
