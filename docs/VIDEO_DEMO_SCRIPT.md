# 5–10 minute video demonstration script

Perform this after provisioning a dedicated development MySQL database and running migrations. Do not claim results that are not visibly demonstrated.

1. **Start backend:** open terminal in `transportayo`; run `npm run start:dev`. Show startup and `http://localhost:3000/api/docs`.
2. **Login / JWT:** register `POST /api/auth/register` passenger and driver accounts if needed, then call `POST /api/auth/login`. Point out the returned `access_token` and safe user object. Save distinct passenger and driver tokens.
3. **CRUD in Postman:** with driver token, create a vehicle via `POST /api/vehicles`; read it via `GET /api/vehicles/:id`; update via `PATCH /api/vehicles/:id`; delete via `DELETE /api/vehicles/:id` (this is the complete CRUD demonstration). Show a passenger ride request, admin-set fare, driver acceptance, and payment record as additional workflows.
4. **Trace source:** open `src/app.controller.ts`, show route/controller; `src/dto.ts`, show validation; `src/app.service.ts`, show business logic and TypeORM repository use; `src/entities.ts`, show tables/relations; `src/migrations/1710000000000-InitialSchema.ts`, show schema.
5. **Protected rejection:** clear Authorization and call `GET /api/auth/profile`. Show HTTP 401.
6. **Database confirmation:** open MySQL Workbench/phpMyAdmin and query `SELECT id,plate,owner_id FROM vehicles;` plus `SELECT id,email,role FROM users;`. Show stored records agree with Postman responses.

Explain in plain language: Postman sends JSON; Nest checks the shape and token; the controller calls the service; the service applies the rules and TypeORM writes MySQL; the result returns to Postman. Record the actual response codes and show your own running system.
