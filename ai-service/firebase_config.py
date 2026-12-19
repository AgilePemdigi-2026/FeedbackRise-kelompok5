
import os
import json
import base64
import firebase_admin
from firebase_admin import credentials, firestore

if not firebase_admin._apps:
    encoded_key = os.getenv("FIREBASE_SERVICE_ACCOUNT_BASE64")

    if encoded_key:
        service_account_info = json.loads(
            base64.b64decode(encoded_key).decode("utf-8")
        )
        cred = credentials.Certificate(service_account_info)
    else:
        from pathlib import Path

        service_account_path = (
            Path(__file__).resolve().parent / "serviceAccountKey.json"
        )

        cred = credentials.Certificate(str(service_account_path))

    firebase_admin.initialize_app(cred)

db = firestore.client()
