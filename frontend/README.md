# Secret Santa, Sorted

A responsive Christmas-themed frontend for a Secret Santa gift exchange platform. The app uses Amplify Gen 3 Better Auth for account authentication and existing backend APIs while preserving local-only Wishlist, Budget Planner, and Gift Finder features.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Environment configuration

Copy `.env.example` to `.env.local` and set:

```sh
VITE_API_BASE_URL=https://example.execute-api.region.amazonaws.com/dev
AMPLIFY_BACKEND_URL=https://your-amplify-backend.example
AMPLIFY_BACKEND_PUBLISHABLE_KEY=your-publishable-key
```

`VITE_API_BASE_URL` must include the deployed API Gateway stage. `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` identify the Amplify Gen 3 backend and are safe to expose to browser code. They are public backend configuration, not private AWS credentials. Do not commit `.env` or `.env.local`.

### Obtain the Amplify backend configuration

For a deployed Amplify Gen 3 environment, use the AWS Amplify Gen 3 CLI to retrieve the deployment values:

```sh
aws amplifygen3 deployment get --id <deployment-id> --output json
```

The command output includes `EnvironmentVariables`. Copy the values for `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` into `.env.local` for local development. Use the production deployment ID for production values.

For a local Amplify Gen 3 backend, run:

```sh
aws amplifygen3 local run
```

The local run output provides the local backend URL and publishable key. The frontend's Vite configuration exposes these values to browser code at build time.

## Authentication

The frontend uses the official `@aws-amplifygen3/backend-client-js` SDK with Amplify Gen 3 managed Better Auth.

Visit `/register` to create an account with your name, email address, and password. The registration flow sends an email verification code when verification is required. Visit `/login` to sign in with your email address and password. The frontend retrieves the active Amplify session, uses it for protected routes and authenticated API requests, and signs out through the dashboard sidebar or profile page. Private routes redirect unauthenticated users to `/login`.

The Navbar shows Login, Register, and Wishlist while signed out. It shows Dashboard, Wishlist, My Groups, Budget Planner, Gift Finder, Profile, and Logout while signed in.

## Dashboard

Visit `/dashboard` after signing in. Dashboard statistics and the latest groups come from the authenticated backend APIs. Wishlist preview ideas remain local demo content.

## Budget Planner

The protected Budget Planner route is `/budget`. `/budget-planner` remains as a compatibility route. Logged-out users are redirected to `/login` with `/budget` preserved as the original destination; successful login returns them to `/budget`. Authenticated users open the planner directly.

## About and How It Works pages

Visit `/about` for the platform story, problem, features, mission, and purpose. Visit `/how-it-works` for the seven-step beginner-friendly process. The homepage Navbar, Footer, and homepage introduction cards link to both pages with React Router routes.

## Profile

Visit `/profile` after signing in to view the authenticated Amplify Better Auth profile details and log out.

The Profile page can edit the Better Auth display name and save it through the authenticated session. Email is shown from the active session and is not editable in this frontend.

## Create Group preview

Visit `/create-group` or choose **Create Group** from the dashboard. The form validates the group details and creates the backend group with an Idempotency-Key. The returned invitation code can be copied once. Participant names and pairing restrictions remain frontend-only because the current Create Group API contract does not persist them.

## Join Group preview

Visit `/join-group`, enter a real invitation code, and select **Join Group**. The backend validates the code, creates membership, and loads the joined group details. The paste button uses browser clipboard access when available and permitted.

## My Groups preview

Visit `/my-groups` or choose **My Groups** from the dashboard sidebar. The page loads authenticated groups with cursor pagination, filters, details, organizer updates, and leave-group actions. Invitation codes are not shown on My Groups because the backend returns the raw code only at Create Group time.

## Wishlist preview

Visit `/wishlist` from the homepage Navbar without signing in, or choose **My Wishlist** from the authenticated dashboard sidebar. The page starts with sample gift ideas unless this browser already has saved wishlist data. Add, edit, delete, favorite, and category-filter actions are saved to this browser's localStorage and remain after refresh. Gift names and positive prices are validated; optional image and product URLs must use `http://` or `https://`. localStorage is browser-level demo storage only, not a database or account sync. Invalid saved data is handled with a warning and is not overwritten until a wishlist change is made.

## Smart Christmas Budget Planner

Visit `/budget-planner` or choose **Budget Planner** from the dashboard sidebar. Set a total Christmas budget in INR and add, edit, or delete expenses with categories, planned and actual amounts, dates, and notes. The dashboard compares planned and actual spending, shows the remaining balance, category bars, and over-budget warnings. Budget data is stored in this browser's localStorage only; it is not connected to an account or database. Invalid stored data is shown with a warning and is not replaced until you save a budget or expense.

## Smart Gift Finder

Visit `/gift-finder` from the Navbar, homepage feature card, or dashboard sidebar. The page contains 60 clearly labelled sample gifts across 12 categories. Search by name, recipient, category, and minimum/maximum INR price; sort low-to-high or high-to-low; view details; add to Wishlist; select, associate, change, remove, clear, and review selected gifts. Selecting a gift immediately saves it in browser localStorage, displays "Gift selected successfully!", highlights the card, and adds it to My Selected Gifts with a running total. Selections persist after refresh and do not alter existing Wishlist data. This is illustrative sample catalogue data—not live shopping inventory or a purchase integration.

## Secret Santa assignment preview

Visit `/assignments` from a real organizer group to generate assignments through the backend. The organizer request uses the selected fictional participant list and restrictions. The backend stores per-giver assignments and returns only a count/status. Visit `/assignment?groupId=<groupId>` or use a My Groups participant link to retrieve only the authenticated user's recipient. The complete mapping is never requested or displayed.

Run the frontend tests from the `frontend` directory with `npm test`. They cover auth error mapping, API headers/errors/token refresh, Secret Santa draws and constraints, budget totals and safe parsing, plus gift recommendation filters and input validation.
