# The dev web site: a private S3 bucket served through CloudFront.
# Nothing in the bucket is public. CloudFront reads it with Origin Access Control (OAC).

data "aws_caller_identity" "current" {}

locals {
  account_id  = data.aws_caller_identity.current.account_id
  bucket_name = "${var.site_name}-${var.environment}-${local.account_id}-${var.region}"
  oac_name    = "${var.site_name}-${var.environment}-oac"
  origin_id   = "s3-${var.site_name}-${var.environment}"
}

# ---------------------------------------------------------------------------
# Bucket: holds the built index.html. Deploys write here (see deploy-dev.yml).
# ---------------------------------------------------------------------------
resource "aws_s3_bucket" "site" {
  bucket = local.bucket_name
}

# Block all public access. CloudFront reads through the bucket policy below.
resource "aws_s3_bucket_public_access_block" "site" {
  bucket = aws_s3_bucket.site.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Only this one CloudFront distribution may read objects
resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "AllowCloudFrontRead"
        Effect    = "Allow"
        Principal = { Service = "cloudfront.amazonaws.com" }
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.site.arn}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.site.arn
          }
        }
      }
    ]
  })
}

# ---------------------------------------------------------------------------
# CloudFront: the public address (https://<id>.cloudfront.net) for the site.
# ---------------------------------------------------------------------------
resource "aws_cloudfront_origin_access_control" "site" {
  name                              = local.oac_name
  description                       = "OAC for ${var.site_name} ${var.environment} bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_distribution" "site" {
  comment             = "${var.site_name} ${var.environment}"
  enabled             = true
  default_root_object = "index.html"
  http_version        = "http2and3"
  is_ipv6_enabled     = true
  price_class         = var.price_class

  origin {
    origin_id                = local.origin_id
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id       = local.origin_id
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true

    # AWS managed "CachingOptimized" policy
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"

    # Screens of the app under /app/ are all served by /app/index.html
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.app_routes.arn
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

# ---------------------------------------------------------------------------
# Routing for the Expo app under /app/ (see app-routes.js)
# ---------------------------------------------------------------------------
resource "aws_cloudfront_function" "app_routes" {
  name    = "${var.site_name}-${var.environment}-app-routes"
  runtime = "cloudfront-js-2.0"
  comment = "Serve /app/index.html for app screens"
  publish = true
  code    = file("${path.module}/app-routes.js")
}
