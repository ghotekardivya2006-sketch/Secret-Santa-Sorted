# Secret Santa, Sorted

A responsive Christmas-themed frontend for a Secret Santa gift exchange platform. The app includes a frontend-only group creation preview; it does not connect to a backend.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Login and registration preview

Visit `/login` or `/register` from the running app. Both forms validate required fields and email format; passwords must be at least 8 characters, and registration passwords must match. A valid submission only confirms the form values pass frontend validation. It does not sign in a user or create an account.

## Dashboard preview

Visit `/dashboard` to explore the responsive dashboard. Group, participant, exchange-date, and wishlist content is labeled sample data. The Create Group, Join Group, My Groups, and My Wishlist sidebar links open frontend preview pages. Other dashboard actions remain unconnected. There is no authentication or database connection.

## Create Group preview

Visit `/create-group` or choose **Create Group** from the dashboard. The form validates the group name, budget range, exchange date, participant names and unique email addresses, and optional pairing restrictions. A successful submission displays a temporary invitation-code preview that can be copied, but it does not save group data, send invitations, or provide a live join code. The preview only exists in the current page state.

## Join Group preview

Visit `/join-group`, choose the **SANTA-DEMO26** sample code, and select **Find Group Preview** to view fictional group details. **Join This Group** only completes an on-screen demo; it does not add a member or save information. The paste button uses browser clipboard access when available and permitted.

## My Groups preview

Visit `/my-groups` or choose **My Groups** from the dashboard sidebar. The page shows fictional sample groups with filters for ownership and exchange status. View Group and View Participants open sample details; copying a code copies only demo data, and the Leave Group prompt never changes membership. If there are no groups, the page displays Create Group and Join a Group links.

## Wishlist preview

Visit `/wishlist` or choose **My Wishlist** from the dashboard sidebar. The page starts with sample gift ideas unless this browser already has saved wishlist data. Add, edit, delete, favorite, and category-filter actions are saved to this browser's localStorage and remain after refresh. Gift names and positive prices are validated; optional image and product URLs must use `http://` or `https://`. localStorage is browser-level demo storage only, not a database or account sync. Invalid saved data is handled with a warning and is not overwritten until a wishlist change is made.

## Smart Christmas Budget Planner

Visit `/budget-planner` or choose **Budget Planner** from the dashboard sidebar. Set a total Christmas budget in INR and add, edit, or delete expenses with categories, planned and actual amounts, dates, and notes. The dashboard compares planned and actual spending, shows the remaining balance, category bars, and over-budget warnings. Budget data is stored in this browser's localStorage only; it is not connected to an account or database. Invalid stored data is shown with a warning and is not replaced until you save a budget or expense.

## Smart Gift Finder

Visit `/gift-finder` or choose **Gift Finder** from the dashboard sidebar. Enter recipient interests, choose an INR budget (₹100, ₹300, ₹500, or a custom amount), and filter by category, handmade ideas, or Eco-friendly mode. Recommendations come from a small local rule-based catalog; they are illustrative price estimates, not live product listings or AI-generated recommendations. No data is sent to a service.

## Secret Santa assignment preview

Visit `/assignments` from the dashboard's My Groups sample details to test an organizer draw, or visit `/assignment` for the demo participant view. The organizer can test groups of 3, 5, 8, 9, or 10 fictional guests, add symmetric pairing restrictions, and generate a randomized one-to-one assignment. The matching algorithm uses augmenting-path matching rather than unbounded retries and reports when no complete draw is possible. Only the fictional Holiday Guest's recipient and sample wishlist are shown in the participant view; the complete draw is not displayed. Assignment previews exist only in in-memory browser state and are not securely stored or privately delivered. Do not use real participant data.

Run the frontend tests from the `frontend` directory with `npm test`. They cover Secret Santa draws and constraints, budget totals and safe parsing, plus gift recommendation filters and input validation.
