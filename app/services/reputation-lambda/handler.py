import json
import os
import uuid

import psycopg2

EXTREME_RATINGS = (1, 5)
FRAUD_STREAK_THRESHOLD = 3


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


def _update_rating(cur, entity_table, entity_id, new_rating):
    cur.execute(f"SELECT rating, rating_count FROM {entity_table} WHERE id = %s", (entity_id,))
    row = cur.fetchone()
    if row is None:
        return
    current_rating, rating_count = row
    updated_count = rating_count + 1
    updated_rating = ((current_rating * rating_count) + new_rating) / updated_count
    cur.execute(
        f"UPDATE {entity_table} SET rating = %s, rating_count = %s WHERE id = %s",
        (updated_rating, updated_count, entity_id),
    )


def _flag_if_fraud_pattern(cur, tutor_id, new_rating):
    if new_rating not in EXTREME_RATINGS:
        return
    cur.execute(
        """
        SELECT rating FROM ratings_log
        WHERE tutor_id = %s
        ORDER BY created_at DESC
        LIMIT %s
        """,
        (tutor_id, FRAUD_STREAK_THRESHOLD - 1),
    )
    recent = [r[0] for r in cur.fetchall()]
    if len(recent) == FRAUD_STREAK_THRESHOLD - 1 and all(r == new_rating for r in recent):
        cur.execute("UPDATE tutors SET flagged_for_review = true WHERE id = %s", (tutor_id,))


def handler(event, _context):
    conn = _db_connect()
    try:
        with conn:
            with conn.cursor() as cur:
                for record in event["Records"]:
                    message = json.loads(record["Sns"]["Message"])
                    tutor_id = message["tutorId"]
                    student_id = message["studentId"]
                    tutor_rating = message["tutorRating"]
                    student_rating = message["studentRating"]

                    _update_rating(cur, "tutors", tutor_id, tutor_rating)
                    _update_rating(cur, "students", student_id, student_rating)

                    cur.execute(
                        """
                        INSERT INTO ratings_log (id, session_id, tutor_id, student_id, rating, created_at)
                        VALUES (%s, %s, %s, %s, %s, now())
                        """,
                        (str(uuid.uuid4()), message["sessionId"], tutor_id, student_id, tutor_rating),
                    )

                    _flag_if_fraud_pattern(cur, tutor_id, tutor_rating)
    finally:
        conn.close()

    return {"statusCode": 200}
