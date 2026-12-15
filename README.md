# School Equipment Borrowing System

A web app for recording school equipment borrowings. Users can search the list, view one record, and add, edit and delete borrowings. It checks loan limits (students 3 days, teachers 7 days) and available stock before saving.

Built with React (Vite), Node + Express and PostgreSQL (Supabase), hosted on Vercel.

## Live URL
- Website: https://project-bwbp.vercel.app
- API: https://project-orpin-eta-19.vercel.app/api/borrowings

## Team and roles
| Name | |What they worked on |
|---|---|---|
| Dominic |  | do the front end |
| _Alexis_ | _ | do the back end |
| | | |

## Major table structure: `borrowings`
| Column | Type | Rules |
|---|---|---|
| id | SERIAL | Primary key, auto-increment |
| borrower_id | INT | Required, foreign key to `borrowers.id` |
| staff_id | INT | Required, foreign key to `staff.id` |
| borrow_date | DATE | Required, not in the future (checked by the API) |
| due_date | DATE | Required, not before `borrow_date`; at most 3 days later for students, 7 for teachers (limit checked by the API) |
| status | VARCHAR(10) | Required, `Borrowed` or `Returned`, default `Borrowed` |

"Overdue" is not stored. It means the status is `Borrowed` and the due date has passed.

Related tables:
- `borrowing_details` (equipment_id, quantity of at least 1): the items in each borrowing, each listed once.
- `return_records` (return_date, equipment_condition `Good`, `Damaged` or `Lost`): filled when the status is `Returned`.

## API routes
| Method | Route | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | /api/borrowings?q=&status= | List, search and filter | 200 | 500 |
| GET | /api/borrowings/:id | One record | 200 | 404, 500 |
| POST | /api/borrowings | Create | 201 | 400, 500 |
| PUT | /api/borrowings/:id | Update | 200 | 400, 404, 500 |
| DELETE | /api/borrowings/:id | Delete | 204 | 404, 500 |
| GET | /api/borrowers | Dropdown options | 200 | 500 |
| GET | /api/staff | Dropdown options | 200 | 500 |
| GET | /api/equipment | Dropdown options with available units | 200 | 500 |

## How to run locally
1. Install Node.js and create a Supabase project.
2. In the Supabase SQL Editor, run `database/supabase_schema.sql`. This erases these tables and reloads the sample data.
3. Start the API:
   ```
   cd server
   npm install
   cp .env.example .env    # Windows: copy .env.example .env
   # edit .env and put your own values
   npm run dev
   ```
4. In a second terminal, start the website:
   ```
   cd client
   npm install
   npm run dev
   ```
5. Open http://localhost:5173

## Environment variables (`.env.example`)
`server/.env`
```
DATABASE_URL=postgresql://postgres.YOURPROJECT:YOUR-PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
CLIENT_URL=http://localhost:5173
```
`client/.env` (optional locally; required on Vercel)
```
VITE_API_URL=http://localhost:3000
```
Never commit a real `.env` file.

## Changes from the Database project and why
| Change | Why |
|---|---|
| MySQL types converted to PostgreSQL (`SERIAL`, `CHECK`) | Supabase runs PostgreSQL |
| Primary keys named `id`; `category_name` and `equipment_name` became `name` | Simpler, consistent names |
| `available_quantity` removed and calculated from borrowings | It cannot go out of sync, and `equipment` stays read-only |
| Borrow, due and return dates are `DATE` | Loan limits are counted in days; avoids time zone errors |
| `staff_id` is required | There is no self-service login, so staff record every borrowing |
| Only `Borrowed` and `Returned` are stored | Overdue is calculated from the due date |
| Login accounts not included | Not required by this project |

