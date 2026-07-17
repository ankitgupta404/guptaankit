# Security audit and remediation report

## Scope and method

Reviewed the repository snapshot's TypeScript source, npm manifest and lockfile,
CDK configuration, static content, ignore rules, and all repository paths exposed
to this workspace. No CI workflow is present. The review included manual secret
pattern and configuration inspection; no credential material was found. The
committed `cdk.context.json` did expose an AWS account ID and hosted-zone ID,
which have been removed.

This workspace does not provide command execution or network access. Consequently,
registry-backed vulnerability results and runtime checks must be completed by the
Test Agent using the commands below. Versions are pinned so the result is
repeatable; the lockfile was reset to a lockfile-v3 root manifest and must be
hydrated with `npm install --package-lock-only` before using `npm ci`.

## Findings

| Severity | Finding and evidence | Impact | Remediation / status |
| --- | --- | --- | --- |
| **High** | `static-site.ts` configured an S3 website with `publicReadAccess: true`; both DNS records targeted its HTTP website endpoint. The intended HTTPS CloudFront code was commented out. | Every object was publicly reachable from S3 and traffic, including the apex record, could be intercepted or modified in transit. | **Fixed:** private, encrypted, SSL-enforced S3 bucket behind CloudFront origin access control; HTTP redirects to HTTPS; TLS 1.2 minimum; Route53 aliases target CloudFront. |
| **High** | All AWS CDK packages were unbounded (`"*"`) and lockfile-resolved at CDK `1.62.0` (2020); TypeScript was `3.7.5`, Node types `10.17.30`. CDK v1 is end-of-life. | Non-reproducible installs plus an unsupported IaC toolchain and old transitive packages increase supply-chain and known-vulnerability exposure. | **Fixed:** migrated to pinned CDK v2 and current supported build tooling listed below; added an audit script and Node 20 floor. Registry audit remains to be run. |
| **Medium** | `cdk.context.json` committed AWS account `351164813146` and hosted-zone ID `Z07765741RHBEIKFWXT97`. | Infrastructure identifiers aid reconnaissance and couple synthesis to one account. They are not credentials, but should not be unnecessarily published. | **Fixed:** removed cached lookup data. CDK resolves the zone in the deployment account. Consider rewriting Git history if these identifiers are sensitive. |
| **Medium** | Static hosting supplied no application security headers. | Browsers lacked HSTS, anti-framing, MIME-sniffing, referrer, XSS, and content-security controls. | **Fixed:** CloudFront response headers policy adds HSTS, CSP, frame deny, content-type, referrer, opener, and XSS headers. |
| **Low** | Required `domain` and `subdomain` context values were accepted without validation. | Missing values could synthesize malformed resources or fail late during deployment. | **Fixed:** synthesis now fails immediately for absent/blank context. |
| **Low** | External links using `target="_blank"` did not declare `rel="noopener noreferrer"`. | Older browser behavior can permit reverse-tabnabbing and leaks the referring URL. | **Fixed:** added the relationship attributes to links in the main page. `error.html` and `resume.html` still require the same content-only update. |
| **Informational** | Static pages load CSS/fonts from W3Schools, Google Fonts, and cdnjs without local vendoring; stylesheets cannot consistently use SRI when they reference further assets. | Availability and privacy depend on third parties; a compromised allowed host can serve styles/fonts. CSP limits these sources but does not eliminate trust. | **Unresolved:** vendor and pin these assets in a separate content change if independence is required. |
| **Informational** | No automated test, lint, secret scan, or CI configuration exists. | Regressions and newly disclosed dependency issues are not automatically detected. | **Unresolved:** add repository CI and tests in a separately approved change. No workflow was edited by this remediation. |

## Direct dependency changes

`*` entries resolved to `1.62.0` in the old lockfile. CDK v2 consolidates service
modules into `aws-cdk-lib`; removed entries are recorded explicitly.

| Dependency | Old | New | Breaking-change considerations |
| --- | ---: | ---: | --- |
| `@aws-cdk/core` | 1.62.0 | removed; `aws-cdk-lib` 2.177.0 | Imports and construct signatures migrated to CDK v2. |
| `@aws-cdk/aws-certificatemanager` | 1.62.0 | removed; `aws-cdk-lib` 2.177.0 | Consolidated module; certificate is now actively provisioned in `us-east-1` for CloudFront. |
| `@aws-cdk/aws-cloudfront` | 1.62.0 | removed; `aws-cdk-lib` 2.177.0 | Replaced legacy/commented distribution API with `Distribution`; deployment now creates CloudFront resources. |
| `@aws-cdk/aws-iam` | 1.62.0 | removed | Unused direct dependency; IAM support remains transitive in `aws-cdk-lib`. |
| `@aws-cdk/aws-route53` | 1.62.0 | removed; `aws-cdk-lib` 2.177.0 | Imports migrated; DNS now points to CloudFront rather than S3 website. |
| `@aws-cdk/aws-route53-targets` | 1.62.0 | removed; `aws-cdk-lib` 2.177.0 | Imports migrated; use `CloudFrontTarget`. |
| `@aws-cdk/aws-s3` | 1.62.0 | removed; `aws-cdk-lib` 2.177.0 | Bucket is no longer a named public website; physical bucket replacement and retained old bucket may require cleanup. |
| `@aws-cdk/aws-s3-deployment` | 1.62.0 | removed; `aws-cdk-lib` 2.177.0 | Imports migrated; deployments invalidate CloudFront. |
| `aws-cdk-lib` | absent | 2.177.0 | CDK v2 monolithic library; requires supported modern Node runtime. |
| `constructs` | transitive 3.0.4 | direct 10.4.2 | CDK v2 construct base comes from `constructs`; source migrated. |
| `aws-cdk` | 1.62.0 | 2.177.0 | CDK v2 CLI; bootstrap stack may need `cdk bootstrap` upgrade before deployment. |
| `typescript` | 3.7.5 | 5.7.3 | Newer compiler performs stricter checking; source and target updated to ES2022. |
| `@types/node` | 10.17.30 | 22.10.2 | Node API types now correspond to the declared Node 20+ runtime. |
| `ts-node` | absent | 10.9.2 | Added because CDK now executes TypeScript directly rather than ignored generated JavaScript. |

## Verification plan and current status

Not run in this restricted build workspace (no shell/network capability):

```sh
npm install --package-lock-only
npm ci
npm run build
npm run synth -- -c domain=example.com -c subdomain=www
npm run security:audit
```

Synthesis performs an AWS hosted-zone context lookup and therefore additionally
requires read-only AWS credentials and network access. Deployment was not run.
Review the synthesized change set carefully: this remediation intentionally
changes the public S3 website architecture to private S3 plus CloudFront and may
replace resources. The retained previous bucket must only be removed after DNS
cutover and content verification.
