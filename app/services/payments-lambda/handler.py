import json
import os
import uuid

import psycopg2

# Tarifa fija por sesion, simulada para la demo (no hay pasarela de pago real
# integrada; el objetivo es mostrar el patron de escrow event-driven).
SESSION_PRICE_COP = 20000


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


def handler(event, _context):
    conn = _db_connect()
    try:
        with conn:
            with conn.cursor() as cur:
                for record in event["Records"]:
                    message = json.loads(record["Sns"]["Message"])
                    session_id = message["sessionId"]

                    # Escrow: el pago queda retenido ("held") hasta que la sesion
                    # se marque como completada. La liberacion del escrow queda
                    # fuera de alcance de esta demo (proximo paso natural del proyecto).
                    cur.execute(
                        """
                        INSERT INTO payments (id, session_id, amount_cop, status)
                        VALUES (%s, %s, %s, 'held')
                        """,
                        (str(uuid.uuid4()), session_id, SESSION_PRICE_COP),
                    )
    finally:
        conn.close()

    return {"statusCode": 200}
