"""AWS Lambda entry point. Mangum turns API Gateway / Function URL events into ASGI calls for FastAPI."""
from mangum import Mangum

from app.main import app

handler = Mangum(app)
