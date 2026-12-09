# Terraform and provider versions for the dev API.
# Run from infra/dev-api/ (see infra/README.md).
terraform {
  required_version = ">= 1.6"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.4"
    }
  }
}

provider "aws" {
  region = var.region

  # Every resource here is tagged so you can see what the project owns
  default_tags {
    tags = {
      Project     = "vaiyavratti"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}
