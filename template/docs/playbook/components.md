---
title: Components
when: Building or choosing a piece of interface
types: all
---

- [review] COMP-01: Look in this project first, then for a well-kept accessible library, and only then build it. Menus, dialogs, date pickers and tables are rarely worth writing from zero.
- [review] COMP-02: A library is judged by upkeep, accessibility, size, licence and how easily it takes our tokens.
- [review] COMP-03: Every state exists: normal, hover, focus, pressed, disabled, loading, empty, error, success, and too much content.
- [review] COMP-04: One component does one job. When options start to contradict each other, split it.
- [review] COMP-05: Components that show things don't fetch data. The page or a hook passes it in.
- [review] COMP-06: It is made shared when a second real use appears, not before.
- [review] COMP-07: Dialogs and menus close with Escape, return focus, and work with the phone's back gesture.
- [test] COMP-08: Shared components are tested by what a person does and sees, not by their inner workings.
