# Raj Sinha – Portfolio (Express + EJS + SQLite)

## Run
```bash
npm install   # no native build needed
cp .env.example .env     # set ADMIN_PASSWORD
npm start                # http://localhost:3000
```
The database (`portfolio.db`) is created and seeded automatically on first start.

## Database (SQLite via Node built-in node:sqlite, Node 22.5+)
| Table | Purpose |
|---|---|
| `profile` | single-row personal info, `available_for_hire` toggles the Hire-me strip |
| `skill_groups`, `skills` | grouped skills |
| `facts` | quick facts in About |
| `projects`, `technologies`, `project_technologies` | projects with many-to-many tech tags |
| `education`, `certificates` | timeline and certifications |
| `messages` | contact-form submissions (`is_read` flag) |
| `resume_downloads` | one row per résumé download |

Schema: `db/schema.sql` · Seed data: `db/seed.js` (only fills empty tables) · Queries: `models/portfolio.model.js`

```bash
npm run db:stats   # row counts
npm run db:reset   # delete the file and re-seed (destroys messages!)
```
Edit content with any SQLite client, e.g. `sqlite3 portfolio.db "UPDATE projects SET github='https://github.com/...' WHERE id=2;"`

## Admin
`/admin` (Basic auth: `ADMIN_USER` / `ADMIN_PASSWORD`) lists contact messages, mark read/unread, delete. Serve over HTTPS in production.

## Résumé
Put your PDF at `public/resume/Raj_Sinha_Resume.pdf`; the "Download résumé" buttons appear automatically.
