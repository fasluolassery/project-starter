---
title: Backend and API
when: Adding or changing endpoints, jobs or business rules
types: webapp, integration, product
---

- [review] API-01: Addresses, methods, status codes, names, paging and errors follow one written pattern.
- [tool] API-02: The API description is generated from the code, or the other way round, and CI fails when they differ.
- [test] API-03: Every input is checked for type, length, range and unknown fields, on the server.
- [test] API-04: Every request checks that this person may do this, to this exact record. Not only that they are signed in.
- [review] API-05: Answers are built from a list of allowed fields. Database records are never returned as they are.
- [test] API-06: Creating or paying twice with the same key happens once.
- [test] API-07: Two people editing the same record: the second one is told, and nothing is overwritten silently.
- [review] API-08: Changes that belong together happen in one transaction. Emails and outside calls wait until it is saved.
- [review] API-09: Slow work goes to a queue with retries, a limit, and a place where failed jobs can be seen and run again.
- [test] API-10: Limits exist for requests, page size, upload size and costly actions, per person and per address.
- [review] API-11: Error answers have one shape with a code. Inner details go to the log, not to the person.
- [review] API-12: Old clients keep working: add, don't rename. Breaking changes get a new version and an end date.
- [review] API-13: Every endpoint is listed, has an owner, and is removed when unused.
- [review] API-14: Business steps that could be abused by a script, such as booking or coupons, have their own protection.
- [review] API-15: Scheduled jobs can run twice or late without harm, and someone notices when one stops.
