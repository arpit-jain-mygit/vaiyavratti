# The dev API: one DynamoDB table and one Lambda with a public Function URL.
# Terraform creates them once. Every merge to main then uploads new code and settings
# (deploy-dev.yml), so the code, the login secret and the mail settings are not in this state.

data "aws_caller_identity" "current" {}

locals {
  account_id  = data.aws_caller_identity.current.account_id
  name        = "${var.site_name}-${var.environment}"
  bucket_name = "${var.site_name}-${var.environment}-${local.account_id}-${var.region}"
}

# ---------------------------------------------------------------------------
# Table: the single table the API uses (see backend/app/db.py)
# ---------------------------------------------------------------------------
resource "aws_dynamodb_table" "main" {
  name         = local.name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "PK"
  range_key    = "SK"

  attribute {
    name = "PK"
    type = "S"
  }

  attribute {
    name = "SK"
    type = "S"
  }

  # Old login codes and sessions are removed by DynamoDB (see backend/app/otp.py and session.py)
  ttl {
    attribute_name = "ttl"
    enabled        = true
  }

  point_in_time_recovery {
    enabled = true
  }

  # Dev holds test accounts and requests people rely on, so deleting it takes two steps
  deletion_protection_enabled = true
}

# ---------------------------------------------------------------------------
# The role the Lambda runs as: logs, this table, and sending login emails
# ---------------------------------------------------------------------------
resource "aws_iam_role" "api" {
  name = "${local.name}-api-exec"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "api_logs" {
  role       = aws_iam_role.api.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy" "api" {
  name = "table-and-mail"
  role = aws_iam_role.api.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:Query", "dynamodb:DescribeTable"]
        Resource = aws_dynamodb_table.main.arn
      },
      {
        Effect   = "Allow"
        Action   = "ses:SendEmail"
        Resource = "arn:aws:ses:${var.region}:${local.account_id}:identity/*"
      },
    ]
  })
}

# ---------------------------------------------------------------------------
# The Lambda. Created with a placeholder; the deploy workflow uploads the real code.
# ---------------------------------------------------------------------------
data "archive_file" "placeholder" {
  type        = "zip"
  output_path = "${path.module}/.placeholder.zip"
  source {
    filename = "app/lambda_handler.py"
    content  = "def handler(event, context):\n    return {'statusCode': 503, 'body': 'Not deployed yet'}\n"
  }
}

resource "aws_lambda_function" "api" {
  function_name = "${local.name}-api"
  role          = aws_iam_role.api.arn
  runtime       = "python3.12"
  architectures = ["x86_64"]
  handler       = "app.lambda_handler.handler"
  timeout       = 15
  memory_size   = 512
  filename      = data.archive_file.placeholder.output_path

  environment {
    variables = {
      TABLE_NAME = aws_dynamodb_table.main.name
    }
  }

  # The workflow owns the code and the settings (the login secret must not be in Terraform state)
  lifecycle {
    ignore_changes = [filename, source_code_hash, environment]
  }

  depends_on = [aws_cloudwatch_log_group.api]
}

# Made before the Lambda, so its logs land here with a retention limit
resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/${local.name}-api"
  retention_in_days = 30
}

# Public URL. Sign-in is checked by the app itself (Bearer sessions), as on the preview APIs.
resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE"
}

# Both are needed for a public Function URL (the preview workflow adds the same two)
resource "aws_lambda_permission" "public_url" {
  statement_id           = "public-url"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.api.function_name
  principal              = "*"
  function_url_auth_type = "NONE"
}

resource "aws_lambda_permission" "public_invoke" {
  statement_id  = "public-invoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "*"
}

# ---------------------------------------------------------------------------
# What the deploy role may do here: update this Lambda, and upload the app to app/ in the dev bucket.
# Added to the existing role as its own inline policy, so its other permissions are untouched.
# ---------------------------------------------------------------------------
resource "aws_iam_role_policy" "deploy" {
  name = var.deploy_policy_name
  role = var.deploy_role_name
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "lambda:GetFunction", "lambda:GetFunctionConfiguration", "lambda:GetFunctionUrlConfig",
          "lambda:UpdateFunctionCode", "lambda:UpdateFunctionConfiguration",
        ]
        Resource = aws_lambda_function.api.arn
      },
      {
        Effect   = "Allow"
        Action   = ["s3:PutObject", "s3:DeleteObject"]
        Resource = "arn:aws:s3:::${local.bucket_name}/app/*"
      },
      {
        Effect    = "Allow"
        Action    = "s3:ListBucket"
        Resource  = "arn:aws:s3:::${local.bucket_name}"
        Condition = { StringLike = { "s3:prefix" = ["app/*", "app"] } }
      },
    ]
  })
}
