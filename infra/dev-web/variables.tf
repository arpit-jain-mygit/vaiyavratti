# Inputs for the dev web site. Defaults match the current dev environment.

variable "region" {
  description = "AWS region for the bucket and the CloudFront origin lookups"
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Environment name used in resource names and tags"
  type        = string
  default     = "dev"
}

variable "site_name" {
  description = "Short name for the site. The bucket is named <site_name>-<environment>-<account>-<region>"
  type        = string
  default     = "vaiyavratti"
}

variable "price_class" {
  description = "CloudFront price class (PriceClass_100, PriceClass_200 or PriceClass_All)"
  type        = string
  default     = "PriceClass_200"
}
