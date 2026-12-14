---
title: Running it
when: Setting up hosting, releases, monitoring or jobs
types: all
---

- [review] OPS-01: The same build goes from staging to production. Only settings differ, and they are checked at the start.
- [test] OPS-02: A release causes no downtime: start the new one, check its health, switch, and finish open requests.
- [owner] OPS-03: Risky features can be switched off, or shown to a few people first, without a release.
- [review] OPS-04: Servers and settings can be rebuilt from what is written down or in code.
- [review] OPS-05: Logs are searchable, have one ID per request, and are kept for a set time.
- [owner] OPS-06: Alerts come from what people notice: down, slow, errors, failed payments or jobs, forms that stop arriving. Each reaches a person who knows what to do.
- [review] OPS-07: The monitoring is watched from outside, so that its own failure is noticed.
- [owner] OPS-08: How much data may be lost and how long it may be down are agreed, and the backups fit that. A copy is kept somewhere else.
- [test] OPS-09: Expected and launch-day traffic were tried, and the first thing to break is known.
- [owner] OPS-10: Domain, certificate, card and licence end dates have a reminder. At least two people can reach every account.
- [review] OPS-11: Costs have an alert.
- [review] OPS-12: One-off jobs on live data are scripts in the repo, reviewed, and run the same way as a release.
- [review] OPS-13: Email really arrives: the domain's sender records are set, and failures are noticed.
- [owner] OPS-14: The launch day has a date, an order of steps, a person, and a moment to turn back.
- [review] OPS-15: After a serious problem, write what happened and what will catch it next time, without blame.
