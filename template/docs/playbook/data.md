---
title: Data
when: Changing stored data, queries, imports or reports
types: webapp, integration, product, showcase
---

- [owner] DATA-01: The main things, their relations and their life cycle are drawn before the first table or collection.
- [review] DATA-02: The database itself enforces what must be true: required, unique, links, allowed values.
- [test] DATA-03: Money is stored in the smallest unit or as a decimal, with its currency. Never as a floating number.
- [review] DATA-04: Moments are stored in UTC. Calendar days, such as birthdays and due dates, are stored as days.
- [review] DATA-05: Every common query has an index, checked with realistic amounts of data. No query runs once per row.
- [test] DATA-06: Structure changes are migrations in the code, tried on a copy, and work with the version before and after.
- [owner] DATA-07: A change to many live records has a backup, a dry run, a count before and after, and a way back.
- [test] DATA-08: Important changes keep who, what, when and the old value.
- [review] DATA-09: Deleting is decided per kind: really gone, hidden, or anonymised, and what happens to linked records.
- [owner] DATA-10: How long each kind is kept is decided, and cleaning up runs by itself.
- [review] DATA-11: Test data is made up. Live data never goes to a developer's computer or the test site.
- [review] DATA-12: Imports check everything first, report each bad row, and can run again without doubles.
- [review] DATA-13: Reports say what they count, for which period and time zone, and match the screens.
