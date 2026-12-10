# Demo API: same stack as dev, with its own table, Lambda and deploy-policy name.
# Use with a separate Terraform workspace: terraform workspace select demo (or new demo)
environment        = "demo"
deploy_policy_name = "demo-api-and-app"
