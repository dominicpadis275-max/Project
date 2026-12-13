# School Equipment Borrowing System

React (Vite) + Node/Express + PostgreSQL (Supabase).

**Major table (full CRUD):** `borrowings`, with its line items (`borrowing_details`) and return info (`return_records`).
**Read-only lookups:** `borrowers`, `staff`, `equipment`, `categories`.

**Live site:** _add your client URL_
**API:** _add your API URL_

## Run on your laptop
1. Create a Supabase project. In SQL Editor, paste `database/supabase_schema.sql` and Run.
2. API:
   ```
   cd server
   npm install
   cp .env.example .env     # put your Transaction pooler URI in DATABASE_URL
   npm run dev
   ```
3. Client (second terminal):
   ```
   cd client
   npm install
   npm run dev              # open http://localhost:5173
   ```

## Deploy on Vercel
1. Push this folder to GitHub. Check that `server/.env` is not there.
2. New Project, Root Directory `server`, environment variable `DATABASE_URL`. Deploy and open `/api/borrowings`.
3. New Project (same repo), Root Directory `client`, environment variable `VITE_API_URL` = API URL (no trailing slash, no `/api`). Deploy.
4. In the server project add `CLIENT_URL` = client URL (no trailing slash), then Redeploy.

## API
| Method | Route | Success | Errors |
|---|---|---|---|
| GET | /api/borrowings?q=&status= | 200 | 500 |
| GET | /api/borrowings/:id | 200 | 404, 500 |
| POST | /api/borrowings | 201 | 400, 500 |
| PUT | /api/borrowings/:id | 200 | 400, 404, 500 |
| DELETE | /api/borrowings/:id | 204 | 404, 500 |
| GET | /api/borrowers, /api/staff, /api/equipment | 200 | 500 |

## Where the requirements are (for the defense)
| ID | Code |
|---|---|
| FR1, FR2, FR6 | `client/src/pages/ListPage.jsx`, `GET /` and `DELETE /:id` in `server/routes/borrowings.js` |
| FR3 | `client/src/pages/DetailPage.jsx` |
| FR4, FR5 | `client/src/pages/FormPage.jsx`, `client/src/components/BorrowingForm.jsx`, `saveBorrowing` |
| FR7, SR3 | `client/src/utils.js`, `server/validate.js`, `checkAgainstDatabase` |
| FR9 | media queries in `client/src/style.css` |
| SR1 | `$1, $2` placeholders in `server/routes/` |
| SR2 | `server/db.js`, `.gitignore`, `.env.example` |
| SR4 | React `{value}` output only |
| SR5 | `console.error` in catch blocks, short messages in responses |
| SR6 | `isId` in `server/validate.js` |

**Why a transaction?** One borrowing is saved in several tables. `BEGIN ... COMMIT` saves all of it or none of it.
It needs one connection, so those queries use `client.query` (same `$1` placeholders as `pool.query`).

## Changes from the Database project
_Check this list against your original export._

| Change | Reason |
|---|---|
| MySQL types converted to PostgreSQL (`SERIAL`, `CHECK`) | Supabase runs PostgreSQL |
| Primary keys named `id`; `category_name` and `equipment_name` became `name` | Simpler, consistent names |
| `available_quantity` removed; it is calculated from borrowings | It cannot go out of sync, and `equipment` stays read-only |
| `borrow_date`, `due_date`, `return_date` are `DATE` | Loan limits are counted in days; no time zone errors |
| `staff_id` is `NOT NULL` | There is no self-service login, so staff record every borrowing |
| `status` stores only Borrowed or Returned | Overdue is calculated from `due_date` |
| Login accounts not included | Not required by the project |

## Group members
_Names and what each one did._
