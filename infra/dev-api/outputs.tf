output "table_name" {
  description = "The API's DynamoDB table"
  value       = aws_dynamodb_table.main.name
}

output "function_name" {
  description = "The Lambda the deploy workflow updates"
  value       = aws_lambda_function.api.function_name
}

output "api_url" {
  description = "Public URL of the dev API"
  value       = aws_lambda_function_url.api.function_url
}
