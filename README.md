# G.M.D & G. Haulers TMS

An operations system for trip dispatch, fleet and client records, proof-of-delivery review, invoicing, and driver payroll summaries.

## Local setup

1. Install PHP and JavaScript dependencies:

   ```sh
   composer install
   npm install
   ```

2. Copy `.env.example` to `.env`, configure the database, and generate the application key:

   ```sh
   php artisan key:generate
   ```

3. Run migrations and build the frontend:

   ```sh
   php artisan migrate
   npm run build
   ```

4. Start the Laravel development server with `php artisan serve`.

## First administrator

For local development, `php artisan db:seed` creates the following verified demo users. They all use the password `password`:

| Role | Email |
| --- | --- |
| Admin | `test@example.com` |
| Manager | `manager@example.com` |
| Dispatcher | `dispatcher@example.com` |
| Driver | `driver@example.com` |

These demo accounts are only seeded in local and testing environments. Do not use the demo password for real employee accounts.

For a real deployment, register the intended administrator account, then promote it from the command line:

```sh
php artisan tms:make-admin admin@example.com
```

Administrators can create staff accounts and assign the Admin, Manager, Dispatcher, or Driver role. Public registration never grants administrator access.

## Business rules

- Driver pay is a fixed amount assigned to each trip.
- Invoice amounts are calculated from trip distance and the client rate captured when the trip is scheduled.
- Drivers submit proof of delivery when completing a trip; an Admin or Manager reviews it before an invoice is created.
- Payroll is summarized from approved trips and is not a payroll-payment workflow.
