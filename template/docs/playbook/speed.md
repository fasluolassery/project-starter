---
title: Speed
when: Building pages, adding images, fonts, scripts or queries
types: all
---

- [owner] SPEED-01: Limits are in the spec. Good starting points on a phone: main content within 2.5 s, reaction within 200 ms, layout shift under 0.1.
- [test] SPEED-02: Those limits are measured on the production build and fail the check when broken.
- [review] SPEED-03: Images have the right size and format for each screen, with space reserved. Only the first one is loaded early.
- [review] SPEED-04: Few font files, only the characters needed, loaded without a flash or jump.
- [review] SPEED-05: Scripts from others (analytics, chat, maps) load late, and each one is worth its cost.
- [review] SPEED-06: Every cache has a written answer to "what clears it, and how fast must that be?"
- [tool] SPEED-07: The size of the first load has a limit in CI.
- [review] SPEED-08: Text is compressed, and unchanged files are cached for long.
- [review] SPEED-09: Lists are cut into pages on the server. Nothing loads "all" of something that grows.
