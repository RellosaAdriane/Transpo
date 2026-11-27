# Requirement compliance checklist

| Requirement | Status | Evidence / limitation |
|---|---|---|
| Initial repository audit | Completed | Repository initially had README, `.gitignore`, and one commit only |
| NestJS TypeScript app and modular routes | Implemented, build verified | `src/app.module.ts`, controllers, `npm run build` |
| TypeORM with MySQL | Implemented, connection verified; schema not verified | Entities, migration, `src/data-source.ts`; local database contains four domain tables, migration not run |
| JWT login, secure hashing, protected routes | Implemented, partially verified | Hashing/unit checks; protected profile returned 401 without token, full token flow not run |
| DTO validation and HTTP error behavior | Implemented, not integration verified | `src/dto.ts`, global `ValidationPipe` |
| Two complete CRUD resource modules | Implemented, DB unverified | Users and vehicles have POST/GET/PUT or PATCH/DELETE operations; linked records correctly restrict unsafe deletion |
| Ride lifecycle and role/ownership rules | Implemented, not integration verified | Transactional acceptance and transition checks in `src/app.service.ts` |
| At least 20 distinct API routes | Implemented | 27 method/route pairs; `docs/API_INVENTORY.md` |
| Migration execution and database persistence | Blocked / pending | Existing tables found; migration not run to avoid modifying unknown existing data |
| SQL export | Implemented, not imported | `transportayo.sql`; schema only, no demo accounts |
| Postman collection and environment | Implemented, HTTP flow verified | `Transportayo/` request YAML and `Transportayo Local Template.environment.yaml`; Postman desktop runner itself not executed |
| README, ignore rules, env template | Implemented | Root files |
| Tests and endpoint verification | Partial | Build, 2 unit tests, and 3 mocked HTTP tests passed; DB-backed endpoints blocked, see `docs/TESTING_REPORT.md` |
| Technical report, diagrams, presentation, demo script | Implemented as source | `docs/` markdown; PDF export not generated |
| Five meaningful commits | Incomplete | Initial Git history has only one commit; no history fabricated |
| GitHub push | Pending | To be done after local commit; requested destination is `RellosaAdriane/Transpo` |
| Video and live presentation | User task | Narration, recording, and upload cannot be performed in repo |

## Estimated academic rubric readiness

This is an evidence-based readiness estimate, not an instructor grade. Weighted components use the supplied rubric weights; the sub-scores reflect implementation and documentation present, discounted where DB-backed verification or real Postman runs are missing.

| Rubric area | Weight | Estimated readiness | Weighted points | Basis |
|---|---:|---:|---:|---|
| Backend implementation | 35% | 70% | 24.5 | Build passes; modules and lifecycle implemented; MySQL integration unverified |
| Design documentation | 20% | 85% | 17.0 | Architecture, ERD, auth and ride diagrams in `FINAL_DOCUMENTATION.md` |
| REST API documentation | 10% | 90% | 9.0 | 27-route inventory with access/body/status intent |
| Database design and implementation | 10% | 55% | 5.5 | Four entities, migration and SQL export; migration/import unverified |
| Authentication and security | 10% | 65% | 6.5 | JWT/hash/ownership code and unit checks; no live token test |
| Presentation | 10% | 80% | 8.0 | Outline and video script prepared; actual defense/video not done |
| Postman API testing | 5% | 50% | 2.5 | Collection covers routes and examples; not run against service |
| **Estimated readiness** | **100%** |  | **73.0%** | **Not a predicted or assigned course grade** |

Remaining proof and completion tasks include a live MySQL migration/startup, endpoint/lifecycle tests against that database, a real collection run, instructor validation of business rules, and the recorded presentation.
