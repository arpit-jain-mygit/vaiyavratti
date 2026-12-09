# Inputs for the dev API. Defaults match the current dev environment.

variable "region" {
  description = "AWS region for the table and the Lambda"
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Environment name used in resource names and tags"
  type        = string
  default     = "dev"
}

variable "site_name" {
  description = "Short name used in resource names"
  type        = string
  default     = "vaiyavratti"
}

variable "deploy_role_name" {
  description = "The GitHub Actions role that deploys to dev (docs/RUNBOOK.md, AWS access). It may update this API and upload the app."
  type        = string
  default     = "vaiyavratti-deploy"
}
