#!/usr/bin/env node
import { App, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { StaticSite } from './static-site';

class MyStaticSiteStack extends Stack {
  constructor(scope: Construct, id: string, props: StackProps) {
    super(scope, id, props);

    const domainName = requiredContext(this, 'domain');
    const siteSubDomain = requiredContext(this, 'subdomain');

    new StaticSite(this, 'StaticSite', { domainName, siteSubDomain });
  }
}

function requiredContext(scope: Construct, key: string): string {
  const value = scope.node.tryGetContext(key);
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Missing required CDK context value: ${key}`);
  }
  return value;
}

const app = new App();
new MyStaticSiteStack(app, 'MyStaticSite', {
  env: { region: 'eu-north-1' },
});
