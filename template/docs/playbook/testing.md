---
title: Testing
when: Writing or reviewing tests
types: all
---

- [review] TEST-01: Each "Done when" line has a proof, and each bug fix has a test that failed before it.
- [review] TEST-02: Test the rules with many small fast tests, the database and API with real ones, and the main journeys in a browser.
- [review] TEST-03: The database isn't faked. Outside systems are, with the fake from INT-02.
- [review] TEST-04: Tests describe behaviour in plain words, so that a refactor doesn't break them.
- [review] TEST-05: Edges are covered: nothing, one, many, too long, zero, negative, other scripts, midnight, month end, no rights.
- [tool] TEST-06: Tests don't depend on each other, the order, the real time or the network. One that sometimes fails is fixed or removed, never just repeated.
- [review] TEST-07: Test data comes from small builders with sensible defaults, and shows only what matters for the test.
- [review] TEST-08: Break the code on purpose once: the test must fail.
- [review] TEST-09: Coverage finds forgotten parts. It isn't a goal, except for money and access rules, where every branch is tested.
- [tool] TEST-10: All checks together stay under about ten minutes, or people stop waiting for them.
