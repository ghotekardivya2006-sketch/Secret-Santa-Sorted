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

Visit `/wishlist` or choose **My Wishlist** from the dashboard sidebar. The page starts with clearly marked example gift ideas. Add, edit, delete, favorite, and category-filter actions update temporary in-page state only. Gift names and positive prices are validated; optional image and product URLs must use `http://` or `https://`. Nothing is persisted after leaving or refreshing the page.

## Secret Santa assignment preview

Visit `/assignments` from the dashboard's My Groups sample details to test an organizer draw, or visit `/assignment` for the demo participant view. The organizer can test groups of 3, 5, 8, 9, or 10 fictional guests, add symmetric pairing restrictions, and generate a randomized one-to-one assignment. The matching algorithm uses augmenting-path matching rather than unbounded retries and reports when no complete draw is possible. Only the fictional Holiday Guest's recipient and sample wishlist are shown in the participant view; the complete draw is not displayed. Assignment previews exist only in in-memory browser state and are not securely stored or privately delivered. Do not use real participant data.

Run the focused algorithm tests from the `frontend` directory with `npm test`. Tests cover 3-, 5-, and 10-person draws, restricted pairs, impossible constraints, invalid participant data, and a deterministic random source.
