# guptaankit.com

A dark-only, static Astro blog using plain Markdown. The production architecture is a private S3 origin behind CloudFront, with Route 53, an ACM certificate, and GitHub OIDC resources defined in CloudFormation.

## Local development

Requires Node.js 20 or later.

```sh
npm install
npm run dev
npm run build
```

The static site is written to `dist/`.

## Writing posts

Add Markdown files under `src/content/posts`. Frontmatter is validated by `src/content/config.ts`:

```md
---
title: A post title
description: A short summary
published: 2025-01-15
tags: [AWS, Architecture]
draft: false
---

Post content.

![Accessible image description](/images/example.gif)
```

Put images and GIFs in `public/images`. Draft posts are excluded from every generated page.

## AWS infrastructure

`infrastructure/template.yaml` provisions:

- a private, encrypted, versioned S3 bucket;
- CloudFront with Origin Access Control and HTTPS-only viewers;
- an ACM certificate and Route 53 A/AAAA aliases for apex and `www`;
- a CloudFront Function that redirects `www` to the apex and resolves directory indexes;
- a GitHub OIDC provider and a deployment role restricted to this repository's `main` branch.

The stack must be created in `us-east-1` because CloudFront certificates must be in that region:

```sh
aws cloudformation deploy \
  --region us-east-1 \
  --stack-name guptaankit-blog \
  --template-file infrastructure/template.yaml \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides HostedZoneId=YOUR_HOSTED_ZONE_ID
```

If the AWS account already has GitHub's OIDC provider, import it into the stack or remove the duplicate provider resource and pass the existing provider ARN before creating the stack.

## Merge deployment contract

The infrastructure exposes `SiteBucketName`, `DistributionId`, and `DeployRoleArn`. A repository deployment workflow should run only on `push` to `main`, request `id-token: write`, build with `npm install && npm run build`, assume `DeployRoleArn`, sync `dist/` with `aws s3 sync --delete`, then invalidate `/*` on `DistributionId`. Configure the repository environment to require approval/branch protection before merge; the IAM trust policy independently rejects tokens from branches other than `main`.

No long-lived AWS credentials are required. Search and comments are intentionally outside v1.

## Legacy archive

Before this replacement is merged to `main`, preserve the current main commit as the `archive/legacy-site` branch. This must be done by a maintainer with Git access; it cannot be represented inside the source patch itself.
