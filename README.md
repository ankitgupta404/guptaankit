# Static website

AWS CDK infrastructure for a private S3 origin served through CloudFront over
HTTPS. Route53 aliases serve both the apex and configured subdomain.

## Prerequisites

- Node.js 20 or newer
- AWS credentials for the target account
- An existing Route53 public hosted zone
- A current CDK bootstrap stack (run `npx cdk bootstrap` if required)

## Commands

```sh
npm ci
npm run build
npm run security:audit
npm run synth -- -c domain=example.com -c subdomain=www
npx cdk deploy -c domain=example.com -c subdomain=www
```

Deployment changes AWS infrastructure. Review `cdk diff` and the synthesized
CloudFormation before deploying. See [SECURITY_AUDIT.md](SECURITY_AUDIT.md) for
the audit findings, dependency migration notes, verification status, and
remaining risks.
