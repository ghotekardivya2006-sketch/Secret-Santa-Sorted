# Secret Santa, Sorted backend scaffold

This folder is a separate AWS SAM backend. **No AWS resources have been deployed.** The health handler is local code, and `POST /groups` writes a group, owner membership, and hashed invitation to DynamoDB in one transaction. Other group endpoints remain placeholders that return `501 Not Implemented`; no sample records are created.

## Files

- `template.yaml` describes the planned Cognito User Pool, API Gateway REST API, Lambda functions, DynamoDB table, environment variables, outputs, and per-function IAM permissions.
- `openapi.yaml` documents request and response shapes for the Stage 1 routes. It is the contract reference; routes and integrations are declared in `template.yaml`.
- `src/handlers/health.js` implements a small health response. It does not check DynamoDB connectivity.
- `src/handlers/createGroup.js` validates the request and atomically creates the group, its organizer membership, and an invitation record. It returns the high-entropy invitation code once and stores only its SHA-256 hash.
- `src/handlers/placeholders.js` contains the list-groups, group-details, and join-group handlers, which return `501` without changing data.
- `src/shared/http.js` creates JSON responses with the configured CORS origin and a consistent `501` error format.
- `events/health.json` is a minimal event for local Lambda invocation.
- `tests/handlers.test.js` checks the health response and ensures group placeholders do not claim success or return fake records.
- `package.json` declares the Node.js runtime and local test/SAM scripts.
- `.gitignore` excludes generated SAM files, dependencies, local environment files, and guided deployment settings.

## Planned DynamoDB records

`template.yaml` provisions one on-demand table with string partition key `PK`, sort key `SK`, and GSI1 (`GSI1PK`, `GSI1SK`). This design does not seed data.

| Entity | Key pattern | Notes |
|---|---|---|
| User profile | `USER#<Cognito sub>` / `PROFILE` | Cognito is the identity source; profile records are created by a future implemented flow. |
| Group | `GROUP#<groupId>` / `META` | Group settings, owner, counts, and exchange date. |
| Group membership | `GROUP#<groupId>` / `MEMBER#<Cognito sub>` | GSI1 uses `USER#<sub>` / `GROUP#<groupId>` to list a user's groups. |
| Invitation | `INVITE#<SHA-256 of code>` / `META` | Store the hash, expiry and use limits; return the raw high-entropy code only once. `expiresAt` is the TTL attribute. |
| Wishlist | `USER#<sub>` / `WISHLIST#<itemId>` | A future handler must enforce owner and assigned-giver visibility. |
| Assignment | `GROUP#<groupId>` / `ASSIGNMENT#<giver sub>` | A future API must retrieve only the authenticated giver's record; never expose a group-wide mapping. |
| Gift reservation | `GROUP#<groupId>` / `RESERVATION#<recipient sub>#<itemId>` | A conditional write will prevent two reservations for the same recipient's gift in that group. |

All application data access is intended to go through Lambda. The table has server-side encryption, point-in-time recovery, and TTL for expiring records. Lambda policies are scoped to this table; no function is granted `Scan` or broad account access. The current placeholders do not access DynamoDB despite the scaffolded policies.

## API contract

API Gateway protects application routes with the Cognito User Pool authorizer. `GET /health` is public. Current group endpoints return `501` until their behavior is implemented. The exact Cognito token type and scopes must be aligned with the frontend authentication flow in the next stage.

| Method and path | Request | Planned response |
|---|---|---|
| `GET /health` | None | `200 { "status": "ok", "service": "secret-santa-api" }`; this only indicates the handler responds. |
| `POST /groups` | `{ "name": "Family Exchange", "description": "Optional", "giftBudget": { "currency": "INR", "minimum": 500, "maximum": 1500 }, "exchangeDate": "2026-12-24" }` | Authenticated Cognito user only. `201 { "group": { "groupId": "...", "name": "...", "role": "owner", "memberCount": 1, "giftBudget": {}, "exchangeDate": "...", "status": "upcoming", "createdAt": "..." }, "invitationCode": "returned-once" }`. A malformed request returns `400`; a DynamoDB transaction conflict returns `409`. |
| `GET /groups?limit=20&cursor=...` | Optional pagination query | `200 { "items": [groupSummary], "nextCursor": null }`; results belong only to the authenticated user. |
| `GET /groups/{groupId}` | Group ID path parameter | `200 groupDetails` for members; non-members receive `403` or a privacy-preserving `404`. |
| `POST /groups/join` | `{ "invitationCode": "high-entropy-code" }` | `200 { "groupId": "...", "membershipStatus": "joined" }`. |

Errors use `{ "error": { "code": "…", "message": "…" } }`. The OpenAPI file defines request schemas, success responses, and common error responses. Budgets include a currency; minimum/maximum ordering and future dates must be validated by the eventual handlers.

Registration and login are intended to use Cognito's own sign-up, confirmation, SRP sign-in, and token-refresh APIs from the frontend. Passwords must not be sent to these group Lambdas. Secret assignment endpoints are not part of this Stage 1 API surface.

## Configuration and credentials

`template.yaml` passes `APP_ENV`, `TABLE_NAME`, `ALLOWED_ORIGIN`, `COGNITO_USER_POOL_ID`, and `COGNITO_CLIENT_ID` to Lambda. `EnvironmentName` and the exact `FrontendOrigin` are CloudFormation parameters. Cognito IDs and the API URL are identifiers, not credentials.

Do not add AWS access keys, Cognito client secrets, or database credentials to this folder or the React bundle. Deployment should use an AWS CLI profile or CI role; Lambda data access should use its execution role. `sam deploy --guided` creates local `samconfig.toml`, which is ignored by Git.

## Local checks

`npm test` requires Node.js 22 and does not require Docker or AWS credentials. For SAM validation/build, install the AWS SAM CLI; Docker is only needed for SAM's local container-based invocation. From this folder:

```powershell
npm test
sam validate --lint --template-file template.yaml
sam build --template-file template.yaml
sam local invoke HealthFunction --event events/health.json
```

The Create Group unit tests mock the DynamoDB document client; they do not contact AWS. `sam local start-api --template-file .aws-sam/build/template.yaml` can be used to explore routes, but local emulation is not a substitute for testing the deployed Cognito authorizer. Unimplemented group endpoints return `501`; no local database or test data is created.

## Deployment

No deploy command has been run. After reviewing the template and choosing the AWS account/region, deploy deliberately with:

```powershell
sam deploy --guided
```

Review the stack changeset and parameter values before approving deployment. The API URL and Cognito identifiers are available as stack outputs. Only after deployment and handler implementation should the frontend be configured to call the API.
