# Vaiyavratti backend

FastAPI + DynamoDB. Runs locally against DynamoDB Local, and against real DynamoDB when deployed.

## Run DynamoDB Local (one time download, then start each time)

DynamoDB Local is the official AWS jar. It needs Java 17+.

```bash
mkdir -p ~/dynamodb-local && cd ~/dynamodb-local
curl -sSL -o dynamodb_local_latest.tar.gz https://d1ni2b6xgvw0s0.cloudfront.net/dynamodb_local_latest.tar.gz
tar -xzf dynamodb_local_latest.tar.gz
java -Djava.library.path=./DynamoDBLocal_lib -jar DynamoDBLocal.jar -sharedDb -inMemory -port 8000
```

Leave that terminal running. `-inMemory` means data is wiped on restart, which is fine for dev.

## Run the API locally

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
export AWS_ACCESS_KEY_ID=local AWS_SECRET_ACCESS_KEY=local AWS_DEFAULT_REGION=ap-south-1
export DYNAMODB_ENDPOINT=http://localhost:8000
.venv/bin/uvicorn app.main:app --reload --port 8080
```

Check it: `curl http://localhost:8080/health` should show `"db": "ok"`.

## Tests

Tests use `moto` (an in-memory DynamoDB mock), so they do not need DynamoDB Local running.

```bash
cd backend
.venv/bin/python -m pytest -q
```

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `TABLE_NAME` | `vaiyavratti` | DynamoDB table |
| `AWS_REGION` | `ap-south-1` | Region |
| `DYNAMODB_ENDPOINT` | empty | Set to `http://localhost:8000` for DynamoDB Local. Empty means real AWS |
