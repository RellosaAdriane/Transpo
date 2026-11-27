# Postman demo walkthrough

Import/select **Transportayo** and **Transportayo Local Template**. `baseUrl` is set to `http://localhost:3001` because port 3000 is occupied on this computer. Start the API with `npm run start:dev`.

## Demo accounts

Passenger and driver accounts are created through the Register requests. The sample logins are:

- Passenger: `passenger@example.test` / `DemoPass123!`
- Driver: `driver@example.test` / `DemoPass123!`
- Admin: `admin@example.test` / `DemoAdmin123!`

Admin registration is deliberately disabled in the API. The local demo admin was created by `npm run seed:demo`; to recreate or reset it, run that command against the local demo database. The seed script refuses to run when `NODE_ENV=production`. These are fake local demo credentials only.

## Run requests in this order

1. **Authentication:** Register passenger, Register driver. Repeated registration gives 409; the request test accepts that because an account already exists. Then run Login, Login as driver, Login as admin. Each saves a separate token and user ID.
2. **Driver:** Register vehicle (DEMO-002), Get own vehicle, Update vehicle, Delete vehicle. This is the driver's complete vehicle CRUD example.
3. **Driver:** Register vehicle for ride (DEMO-RIDE-001) and Go available. This leaves the driver a vehicle for ride acceptance on a fresh database.
4. **Passenger:** Get passenger profile, Update passenger profile, Request ride, List own rides, Get ride. Request ride saves `rideId` automatically.
5. **Admin:** Set ride fare. Admin can only set fare while the ride is still requested.
6. **Driver:** Accept ride, Start ride, Complete ride. This demonstrates driver-owned status transitions.
7. **Passenger:** Submit ride payment, List own payments, Get own payment.
8. **Admin:** Set payment paid.
9. To demonstrate delete on a ride without deleting the completed ride/payment, run Passenger ? Create ride to delete, then Admin ? Delete pending cleanup ride. Admin ? Create passenger user ? List users ? Get managed user ? Update managed user ? Delete managed user demonstrates user CRUD.

Requests under the original **Users**, **Vehicles**, **Rides**, and **Payments** folders are the full endpoint reference. The role-specific folders are the simple demo flows. Do not use Run collection for all requests at once: some require prior requests and a specific role token.

## Expected responses

Successful creates return 201; GET/PATCH/PUT usually return 200; DELETE returns 204 with no body. Missing/invalid tokens return 401, role or ownership errors return 403, and duplicate/state conflicts return 409. If a sample email or vehicle plate already exists, login with the sample account or choose a new unique plate/email in the request body.
