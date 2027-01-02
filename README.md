# Greenlight

[![Browser tests](https://github.com/alejadoandrew/greenlight/actions/workflows/tests.yml/badge.svg)](https://github.com/alejadoandrew/greenlight/actions/workflows/tests.yml)

A QA and test management web app. Plan test cases, record test runs, and track defects in one place, so you know when a release is ready to go.

**Live demo:** https://greenlight-five-peach.vercel.app/login

Click **Try the demo** to look around a sample project. No account needed. The demo is look only. To create your own projects, sign up for a free account.

This is a portfolio project. All sample data is made up.

## What it does

- **Projects:** each project has its own members, with the role lead, tester, or developer.
- **Team:** leads invite people with a one-time link, change roles, and remove people. A project always keeps at least one lead.
- **Test cases:** title, priority, type, preconditions, and steps with expected results. Deleted test cases stay visible in past test runs.
- **Test runs:** pick test cases, record passed, failed, or blocked, then complete the run to lock its results.
- **Defects:** report a defect from a failed result. The steps and results are filled in for you.
- **Defect board:** a Kanban board with the columns open, in progress, ready for retest, closed, and reopened.
- **Dashboard:** open defects by severity and the latest test runs.
- **AI drafts:** paste a requirement, get draft test cases, and save only the ones you pick. This is limited to approved accounts, so it is not part of the demo.

## Built with

| Part | Technology |
|---|---|
| Web app | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS |
| Database and login | Supabase (PostgreSQL) |
| AI | Google Gemini API |
| Browser tests | Playwright, run by GitHub Actions |
| Hosting | Vercel, deployed on every push to main |

## How access is protected

- Every table uses row level security (RLS), so the database itself decides who can read or change each row.
- Roles are checked in the database, not only in the app.
- Invite links are random, work once, and expire after 7 days. Joining happens in one database function.
- Completed test runs are locked by a database rule.
- The demo account is read only. Restrictive RLS policies refuse every change, and a trigger protects its login details.
- The AI key stays on the server. Each approved user has a daily limit, counted in the database.

The full database setup is in [docs/schema.sql](docs/schema.sql).

## Run it on your computer

You need Node.js 20.9 or newer and a free Supabase project.

1. Clone this repository and install the packages:

   ```bash
   npm install
   ```

2. In the Supabase SQL Editor, run `docs/schema.sql` on a new, empty project.

3. Create a file named `.env.local` in the main folder:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   GEMINI_API_KEY=your-gemini-key
   ```

   The Gemini key is only needed for AI drafts.

4. Start the app and open http://localhost:3000:

   ```bash
   npm run dev
   ```

The **Try the demo** button works only if you create the demo account in your own database.

## Automated tests

Browser tests open the app and click through it like a user. They cover:

- Login: the login guard, a wrong password, the demo button, and log out
- Main screens: the dashboard, a project page, a locked test run, and the defect board
- The look-only demo: no edit or delete buttons
- Invitations: the login note, a link that does not work, and no team controls for the demo
- The phone layout

GitHub Actions runs lint, the build, and all the tests after every push to main. The tests log in with the look-only demo account, so they never change any data.

To run them on your computer, use Node.js 22, 24, or 26. Install the test browser once, then start the tests:

```bash
npx playwright install chromium
npx playwright test
```

The tests expect the demo account and its sample project, so on a new database only the tests that need no demo data will pass.
