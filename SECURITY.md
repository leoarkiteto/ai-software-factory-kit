# Security policy

## Supported versions

Fabwright is in beta. Fixes go into the latest release only.

## Reporting a vulnerability

Do not put the details of a vulnerability in a public issue.

Report it privately: open the repository's [Security tab](https://github.com/leoarkiteto/fabwright/security) and choose **Report a vulnerability**. If that button is not there, open an issue that only asks for a private contact, with no details.

Please include:

- the Fabwright and Claude Code versions, and your operating system;
- the steps to reproduce it, with the command, config or repository content involved;
- what an attacker gains.

Remove secrets and private code from anything you send. The project has one maintainer and promises no response time.

## What counts

Read [Security and limitations](docs/guide/security.md) first: it says what the guards protect and what they do not.

Examples of vulnerabilities:

- `fabwright-state` or `fabwright-install` writing outside the repository, or changing files you did not approve;
- `fetch-design-image` fetching from a host, or copying a file, that its checks should refuse;
- repository content, a web page or a design that makes the kit run commands or expose secrets;
- an agent with more tools than its role documents.

Known limits, not vulnerabilities:

- The guards read the command text and are not a sandbox. A script can do what the guard would deny.
- The guards fail open, and do nothing outside an active workflow.

A dangerous command that the guard should recognise but lets through is still worth reporting. If it needs no private handling, a normal issue is fine.

Report problems in Claude Code itself to Anthropic.
