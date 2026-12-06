# Terraform and provider versions for the dev web site.
# Run from infra/dev-web/ (see infra/README.md).
terraform {
  required_version = ">= 1.6"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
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
