# Infrastructure (Terraform)

Every AWS resource the project owns is defined here, so it can be rebuilt from scratch.

## Layout

- `dev-web/`: the dev site (private S3 bucket + CloudFront + OAC), and the routing that serves the Expo app under `/app/`.
- `dev-api/`: the dev API: DynamoDB table, Lambda with a public Function URL, its role, and what the deploy role may do with them. The workflow uploads the code; Terraform only creates the pieces.

The same two stacks serve demo. Use the `demo` workspace with `demo.tfvars` (see docs/RUNBOOK.md, section 8). Prod is not written yet.

## Run it

Log in first: `aws sso login --profile vaiyavratti`

```bash
export AWS_PROFILE=vaiyavratti
cd infra/dev-web      # or infra/dev-api
terraform init
terraform plan
```

A plan that shows `No changes` means the code matches what is in AWS.

## State

State is kept locally (`terraform.tfstate`) and is git-ignored. A remote state bucket is a later step, because it needs its own bucket that is created outside this code.

## Not covered yet

- Per-branch preview Lambdas and tables: created and removed by the workflows, not here.
- The GitHub OIDC provider and the deploy roles: shared, not yet written.
- The prod environment.
- The demo stack has not been applied yet. The IDs in `promote-demo.yml` (bucket, distribution `E2OVT0AOR23U3A`) may point at resources made by hand before this code existed; check before applying.
