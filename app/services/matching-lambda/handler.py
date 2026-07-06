import json
import os
import uuid

import boto3
import psycopg2

sns = boto3.client("sns")


def _db_connect():
    host, _, port = os.environ["DB_ENDPOINT"].partition(":")
    return psycopg2.connect(
        host=host,
        port=port or "5432",
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USERNAME"],
        password=os.environ["DB_PASSWORD"],
        connect_timeout=5,
    )


def _best_tutor(cur, subject):
    cur.execute(
        """
        SELECT id, name FROM tutors
        WHERE %s = ANY(subjects) AND available = true
        ORDER BY rating DESC
        LIMIT 1
        """,
        (subject,),
    )
    return cur.fetchone()


def handler(event, _context):
    conn = _db_connect()
    try:
        with conn:
            with conn.cursor() as cur:
                for record in event["Records"]:
                    body = json.loads(record["body"])
                    student_id = body["studentId"]
                    subject = body["subject"]

                    tutor = _best_tutor(cur, subject)
                    if tutor is None:
                        # Sin tutor disponible: se podria republicar a una cola de
                        # espera; fuera de alcance de esta demo.
                        continue

                    tutor_id, tutor_name = tutor
                    session_id = str(uuid.uuid4())
                    cur.execute(
                        """
                        INSERT INTO sessions (id, student_id, tutor_id, subject, status)
                        VALUES (%s, %s, %s, %s, 'matched')
                        """,
                        (session_id, student_id, tutor_id, subject),
                    )

                    sns.publish(
                        TopicArn=os.environ["SNS_TOPIC_ARN"],
                        Message=json.dumps(
                            {
                                "sessionId": session_id,
                                "studentId": student_id,
                                "tutorId": tutor_id,
                                "tutorName": tutor_name,
                                "subject": subject,
                            }
                        ),
                        MessageAttributes={
                            "event_type": {"DataType": "String", "StringValue": "matched"}
                        },
                    )
    finally:
        conn.close()

    return {"statusCode": 200}
