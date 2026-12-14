---
title: Code quality and conventions
when: Writing, changing or reviewing any code
types: all
---

- [review] CODE-01: Single responsibility: a file, function or class has one reason to change. If its name needs "and", split it.
- [tool] CODE-02: Size and complexity have limits in the linter. Good starting points: functions of about 50 lines, files of about 300, nesting of 3.
- [tool] CODE-03: The strictest type checking is on, including unchecked index access. No `any`, and no silenced error without a reason beside it.
- [tool] CODE-04: A formatter decides the style. Nobody discusses it.
- [tool] CODE-05: Lint warnings fail CI. A disabled rule has a comment that says why.
- [tool] CODE-06: Unused files, exports and packages fail CI. Old code is deleted, not commented out.
- [tool] CODE-07: Copied blocks fail CI above a small limit. Two pieces that only look alike but change for different reasons stay apart.
- [review] CODE-08: Names say what a thing is in the client's words, the same word everywhere, listed in the spec when unclear. No "data", "helper", "manager" or "utils2".
- [tool] CODE-09: File and folder names follow one pattern.
- [review] CODE-10: Input is checked where it enters. After that the types are trusted, and the same check isn't repeated.
- [review] CODE-11: Impossible states can't be written: one status instead of three true/false fields, and separate types for things that must not be mixed, such as two kinds of ID.
- [review] CODE-12: Errors are named, carry what is needed to understand them, and are handled in one place. None are swallowed.
- [review] CODE-13: Functions get what they need as arguments. Time, randomness and settings are passed in, so tests can control them.
- [review] CODE-14: Prefer plain functions, composition and early returns. Use a design pattern when it removes a real problem, and not to show it is known.
- [review] CODE-15: Comments explain why, not what. A workaround links to its cause.
- [review] CODE-16: New code follows the way the code around it is written. A better way is proposed for all of it, not added as a second way.
- [review] CODE-17: A refactor changes no behaviour, has its own pull request, and has tests that pass before and after.
- [review] CODE-18: Leave the touched part a little better. Bigger problems become an issue, not a surprise in the diff.
- [owner] CODE-19: A new package is worth its size and risk: kept up, licence allowed, and not a few lines we could write.
- [tool] CODE-20: Whatever a git hook checks, CI checks too.
