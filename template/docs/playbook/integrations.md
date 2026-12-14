---
title: Integrations and payments
when: Connecting to another system
types: integration, webapp, showcase
---

- [owner] INT-01: The contract is written with real examples: fields, formats, sign-in, limits, errors, test system, contact person.
- [test] INT-02: A fake version of the other system runs in tests, and can be slow, fail, or answer wrongly.
- [test] INT-03: Every call has a time limit. Retries wait longer each time, stop, and happen only when repeating is safe.
- [test] INT-04: What they send is checked like any stranger's input: signature, shape, age, and whether it came before.
- [test] INT-05: Messages that arrive twice, late or in the wrong order still give the right result.
- [review] INT-06: When they are down, people can go on or are told plainly, and nothing is lost.
- [owner] INT-07: For each shared fact, one system is the truth.
- [review] INT-08: Both systems are compared regularly, and differences reach a person.
- [review] INT-09: Each exchange can be followed by one ID in the logs, without secrets or personal data.
- [test] INT-10: Payments are confirmed by the provider's message to the server, never by the visitor's browser. Refunds and partial payments are covered.
- [review] INT-11: Addresses that people enter can't make the server call inner systems.
- [owner] INT-12: Price, limits, data location, and what we do if the provider changes or closes are known.
- [review] INT-13: Keys differ per environment, have the fewest rights, and can be replaced without a release.
