---
title: Architecture and folders
when: Starting a project, adding a module, or moving code
types: all
---

**The default for a backend.** Change it only with a decision in `docs/decisions/`.

```text
src/
  modules/
    orders/                one folder per business area, not per technical kind
      index.ts             the only door: other modules import from here
      orders.routes.ts     HTTP in and out. Checks input, calls the service, shapes the answer
      orders.service.ts    the steps of a job: permissions, transactions, calling others
      orders.domain.ts     the rules. Pure: no database, no clock, no network
      orders.repository.ts the only place that talks to the database
      orders.schema.ts     the shape of input and output. Types come from here
      orders.test.ts       next to what it tests
  integrations/            one folder per outside system, behind our own interface
  shared/                  small things that know nothing about the business
  config.ts                reads and checks the settings, once, at the start
  app.ts                   puts it all together
```

Direction: routes → service → domain and repository. Never back, and never around.

For a frontend it is the same idea: `features/<area>` with its own components, data and tests, thin pages, and `shared` for what has no business meaning. Follow the framework's own folders where it has them.

- [tool] ARCH-01: The direction above is enforced by an import checker in CI: routes can't reach the database, the domain imports nothing from outside, and modules use each other's door only.
- [tool] ARCH-02: No circular imports.
- [review] ARCH-03: Each module owns its data. Another module asks it, and never reads its tables.
- [review] ARCH-04: Single source of truth: each fact, rule, list, type and setting has one home, and everything else is derived from it or imports it. Types come from the schema, the API client from the API description.
- [review] ARCH-05: Start with one app and one database. Splitting into services needs a measured reason.
- [review] ARCH-06: Outside systems and libraries that may be replaced sit behind a small interface written in our words.
- [review] ARCH-07: Nothing is built for a future that isn't in the spec. Two real uses come before an abstraction.
- [review] ARCH-08: The app keeps no state in memory or on its own disk that a second copy or a restart would lose.
- [owner] ARCH-09: Choices that are expensive to change (database, hosting, sign-in, framework, tenancy) have a decision with the alternatives.
- [review] ARCH-10: `docs/stack.md` has a picture of the parts and how a request travels, and it is still true.
- [review] ARCH-11: When several customers share the system, the customer ID is a required first argument at the database layer, so that forgetting it doesn't compile.
