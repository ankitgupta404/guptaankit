# guptaankit.com

A dark, accessible static blog built with [Astro](https://astro.build). Posts are plain Markdown, with generated post and tag pages.

## Local development

Use Node.js 20 or newer.

```sh
npm install
npm run dev
npm run build
```

Add posts under `src/content/blog`. Frontmatter supports `title`, `description`, `published`, optional `updated`, `draft`, `tags`, `image`, and `imageAlt`. Put directly referenced images and GIFs in `public/images`.

## Infrastructure

`infrastructure/template.yaml` provisions a private, encrypted S3 bucket, CloudFront with origin access control, an ACM certificate, Route 53 records, the `www` redirect, and a least-privilege GitHub deployment role. Deploy this stack in **us-east-1** because CloudFront requires its ACM certificate there.

The template accepts the Route 53 hosted zone ID and an existing GitHub Actions OIDC provider ARN. Creating that account-level provider is intentionally separate so one provider can be shared safely by multiple repositories.

After provisioning, configure these GitHub repository variables from stack outputs:

- `AWS_DEPLOY_ROLE_ARN`
- `SITE_BUCKET`
- `CLOUDFRONT_DISTRIBUTION_ID`

The deployment workflow should run only on pushes to `main` after an approved PR is merged, build `dist`, sync it to S3, and invalidate CloudFront. No long-lived AWS credentials are required.

## Scope

Search and comments are deferred to v2.
