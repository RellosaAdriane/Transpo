# 10–15 minute presentation outline

1. **Project overview (1 min):** problem, passenger/driver/admin roles, prototype scope.
2. **Architecture (2 min):** Postman → controller → validation/guard → service → TypeORM → MySQL; show modules and Swagger.
3. **Database design (2 min):** users, vehicles, rides; keys, unique constraints, restricted deletes.
4. **REST API design (2 min):** 27 route pairs and REST verbs; show endpoint inventory.
5. **Authentication/security (2 min):** password hashing, JWT, bearer guard, roles, record ownership.
6. **Ride lifecycle (2 min):** request, accept, start, complete/cancel; discuss row lock and availability updates.
7. **Postman/backend demo (2–3 min):** run after database setup; login, CRUD and rejected protected request.
8. **Conclusion/limitations (1 min):** implemented scope, DB tests still to execute, payment ledger, maps, and gateway processing limitations.

## Possible defense questions

- **Why NestJS?** It provides modules and dependency injection that keep HTTP, business logic, and persistence organized.
- **Why hash passwords?** A leaked database then does not directly reveal each user's password; bcryptjs uses salted adaptive hashes.
- **What does JWT do?** It proves the authenticated identity on later requests without resending a password.
- **Why transactions for accepting rides?** The ride assignment and driver's availability must update together, and row locks prevent duplicate acceptance.
- **Why disable TypeORM synchronize?** Unreviewed schema changes at startup can risk data; migrations make changes explicit.
- **What did you test?** State only commands actually executed; presently `npm run build` passed, DB/API tests need a running MySQL instance.
- **Why admin registration is disabled?** Publicly creating admin accounts would grant broad access; provision them in a controlled process.
- **What is incomplete?** DB-backed endpoint verification, SQL import test, Postman run, and instructor validation of lifecycle rules.
