"""Run the whole backend on this computer with one command. For development only.

  python -m scripts.dev_server          (from the backend folder; this computer only)
  python -m scripts.dev_server --lan    (also reachable by a phone on the same Wi-Fi)

Uses an in-memory DynamoDB (moto), so it needs no Java and no AWS account, and all data is lost
when it stops. Login codes are printed here instead of being emailed.
"""
import argparse
import os
import secrets

from moto.server import ThreadedMotoServer

DB_PORT = 8001
API_PORT = 8080


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--lan", action="store_true", help="let a phone on the same Wi-Fi reach the API")
    args = parser.parse_args()

    ThreadedMotoServer(ip_address="127.0.0.1", port=DB_PORT, verbose=False).start()
    # Set before the app is imported, because config.py reads these once. Fixed values, so this
    # script can never reach a real AWS account or send a real email.
    os.environ.update(
        AWS_ACCESS_KEY_ID="local",
        AWS_SECRET_ACCESS_KEY="local",
        AWS_REGION="ap-south-1",
        DYNAMODB_ENDPOINT=f"http://127.0.0.1:{DB_PORT}",
        MAIL_MODE="log",
        OTP_SECRET=secrets.token_hex(16),
        # Expo web and the Angular dev server
        ALLOWED_ORIGINS="http://localhost:8081,http://localhost:4200",
    )

    import uvicorn

    from app.db import create_table_if_missing
    from app.main import app

    create_table_if_missing()
    uvicorn.run(app, host="0.0.0.0" if args.lan else "127.0.0.1", port=API_PORT)


if __name__ == "__main__":
    main()
