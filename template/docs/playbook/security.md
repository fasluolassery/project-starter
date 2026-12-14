---
title: Security
when: Touching sign-in, permissions, uploads, input, settings or packages
types: all
---

- [review] SEC-01: For each feature, ask: who would misuse this, how, and what would it cost us? Write down the answer for risky ones.
- [test] SEC-02: Everything is refused unless a rule allows it. The rules live in one place on the server.
- [review] SEC-03: Text from people is encoded for where it is shown or used. Queries and commands are never built by joining text.
- [review] SEC-04: Sign-in uses a proven library or service. Passwords are long, checked against leaked ones, and stored with a slow hash.
- [test] SEC-05: Guessing is slowed down. Answers don't reveal whether an account exists. Resetting a password is as safe as signing in.
- [owner] SEC-06: Admins use a second step at sign-in.
- [test] SEC-07: Sessions end on sign-out, password change and lost access. Cookies are secure, http-only and same-site.
- [review] SEC-08: Signed tokens have a fixed algorithm, a short life, and a checked sender and receiver. Sign-in through others follows the current standard flow.
- [test] SEC-09: Uploads are checked by content, renamed, limited, and served so that they can't run.
- [test] SEC-10: Security headers are set: content policy, framing, type sniffing, referrer, HTTPS only. Requests from other sites can't change anything.
- [tool] SEC-11: Secrets are never in code, logs, addresses or the browser. A leaked one is replaced, not only deleted.
- [review] SEC-12: Encryption uses standard tools and current settings. Nothing is invented. All traffic is encrypted, also to the database.
- [tool] SEC-13: Packages are locked, scanned and updated every week.
- [review] SEC-14: Live settings differ from development: no debug, no default accounts, no open database, no error details.
- [test] SEC-15: Sign-ins, refusals and admin actions are logged, without passwords, tokens or more personal data than needed.
- [review] SEC-16: Public forms have limits and protection from bots that doesn't annoy people.
- [owner] SEC-17: It is written down who does what when data leaks, including who must be told and how fast.
- [owner] SEC-18: Before a launch with money or sensitive data, someone outside the project tests the security.
