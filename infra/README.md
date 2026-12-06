# Infrastructure (Terraform)

Every AWS resource the project owns is defined here, so it can be rebuilt from scratch.

## Layout

- `dev-web/`: the dev site (private S3 bucket + CloudFront + OAC). More slices (demo, prod, the real app) are added as their own folders.

## Run it

Log in first: `aws sso login --profile vaiyavratti`

```bash
export AWS_PROFILE=vaiyavratti
cd infra/dev-web
terraform init
terraform plan
```

A plan that shows `No changes` means the code matches what is in AWS.

## State

State is kept locally (`terraform.tfstate`) and is git-ignored. A remote state bucket is a later step, because it needs its own bucket that is created outside this code.

## Not covered yet

- Per-branch preview Lambdas and tables: created and removed by the workflows, not here.
- The GitHub OIDC provider and the deploy roles: shared, not yet written.
- The demo and prod environments.
