# Secret Santa, Sorted

**Multi-city Secret Santa gift exchange with exclusion rules and blind late-dropout recovery, built to ship on AWS.**

![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![AWS Amplify](https://img.shields.io/badge/AWS-Amplify-FF9900?style=flat-square&logo=amazonaws&logoColor=white)
![AWS Lambda](https://img.shields.io/badge/AWS-Lambda-FF9900?style=flat-square&logo=awslambda&logoColor=white)
![Amazon DynamoDB](https://img.shields.io/badge/Amazon-DynamoDB-4053D6?style=flat-square&logo=amazondynamodb&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)

> **Live Demo:** https://secret-santa-sorted-yek2qh.amplify.app · **Video Demo (3 min):** [Watch on YouTube](https://youtu.be/esP6dlHqDcc) · **Hackathon:** WeMakeDevs × AWS Builder Center Winter Hacks 2026 (`Team cold start`)

Most Secret Santa apps break the moment one person drops out after the draw. You end up resetting the entire group, leaking pairings in spreadsheets, and ruining the surprise.

**Secret Santa, Sorted** is a 100% serverless gift-exchange web app that runs the entire event: room creation, exclusion rules, private wishlists, spoiler-free matching, and **blind late-dropout reassignment**, with zero servers to manage or spoilers for the organizer.

<img width="1190" height="803" alt="homepage" src="https://github.com/user-attachments/assets/967c32f8-8d37-4a3c-b46e-45123eb0e087" />

---

## Judge This in 90 Seconds

1. **Open the live app:** [secret-santa-sorted-yek2qh.amplify.app](https://secret-santa-sorted-yek2qh.amplify.app)
2. **Create a room:** Set an event name, budget (e.g., ₹500), and exchange date to generate a unique 6-character room code.
3. **Add participants and exclusions:** Join the room with a few names and add exclusion rules (e.g., roommates or partners who shouldn't draw each other).
4. **Add wishlists:** Add private gift hints and optional external links (Amazon/Flipkart).
5. **Run the draw:** Reveal your own match privately and toggle **Mark as Ordered** so the host can track progress without seeing who bought what.
6. **Trigger a late dropout:** Remove a participant after pairings are live to watch the app cleanly re-route only the affected Santa without resetting everyone else's match.

<p align="center">
  <img src="./docs/match-reveal.png" alt="Secret Santa Match Reveal" width="460" />
</p>

---

## The Problem

Organizing a Secret Santa across cities, friend groups, or teams usually falls into three messy failures:

* **Chaotic coordination:** Names, budgets, addresses, and wishlist links get buried in group chats and spreadsheets.
* **Organizer spoilers:** Someone has to manually check exclusions, which ruins the surprise for the host.
* **The late-dropout nightmare:** If one person backs out after names are drawn, traditional apps force a full redraw, breaking everyone who already ordered their gift.

**Secret Santa, Sorted** solves all three by enforcing exclusion rules in code, keeping match reveals strictly private, and patching dropouts surgically.

---

## What It Does

| Capability | Detail |
| :--- | :--- |
| **Instant Room Creation** | Create an event with a custom name, budget, and exchange date; share a 6-character room code for anyone to join. |
| **Exclusion-Constrained Matching** | Blocks unwanted pairings (partners, roommates, duplicates) and guarantees a closed gift ring with zero self-matches. |
| **Private Wishlists** | Participants add gift hints and external shopping links so Santas never have to guess. |
| **Blind Late-Dropout Recovery** | If a participant drops out after the draw, only their assigned Santa is re-routed to the dropout's recipient, keeping everyone else's pairing intact. |
| **Anonymous Order Tracking** | Santas toggle **Mark as Ordered** so the host sees event readiness without revealing who is gifting whom. |
| **Zero-Server AWS Stack** | Hosted on AWS Amplify and backed by API Gateway, Python Lambda, DynamoDB, and Cognito in `ap-southeast-2`. |

---

## Architecture (AWS-First)

![Secret Santa AWS Serverless Architecture](https://github.com/Shubh-0077/secret-santa-sorted-/blob/main/docs/aws-workflow.gif?raw=true)

```text
User Browser
   │
   ▼  (1) Loads static React + Vite + Tailwind app
AWS Amplify Hosting (secret-santa-sorted-yek2qh.amplify.app)
   │
   ├──▶ (2) Sign-in / JWT tokens ──▶ Amazon Cognito
   │
   ▼  (3) HTTPS fetch + CORS check
Amazon API Gateway (secret-santa-api · ap-southeast-2)
   │      • Strict origin allowlist (Amplify prod URL + localhost dev)
   │      • Routes REST requests to backend handlers
   ▼  (4) Invokes serverless functions
AWS Lambda (Python)
   │      • Room creation & 6-char code generation
   │      • Exclusion-constrained closed-ring matching
   │      • Blind late-dropout reassignment
   ▼  (5) Low-latency read / write
Amazon DynamoDB
          • Rooms, participants, wishlists, exclusions, matches
```

### Design Rules

* **Code decides the draw:** Exclusion constraints and closed-ring guarantees are enforced deterministically in Python Lambda functions.
* **No full redraws on dropouts:** Removing a participant patches only the single broken link in the gift ring (`A → B → C` becomes `A → C`), preserving all existing orders.
* **Strict origin security:** API Gateway enforces an exact CORS allowlist (`https://secret-santa-sorted-yek2qh.amplify.app` with no trailing slash).
* **Secrets stay out of Git:** Local `.env` files are ignored; production configs (`VITE_API_URL`, `VITE_USER_POOL_ID`, `VITE_USER_POOL_CLIENT_ID`) are injected at build time in AWS Amplify.

---

## AWS Services Used

| Layer | Service | Role |
| :--- | :--- | :--- |
| **Hosting & CI/CD** | AWS Amplify | Auto-builds and deploys `frontend/` from `main` via Vite (`dist/`) |
| **Identity** | Amazon Cognito | User pool authentication and JWT token issuance |
| **Edge API** | Amazon API Gateway | Single HTTPS entry point (`sv7diodu0d`), routing, and CORS enforcement |
| **Compute** | AWS Lambda (Python) | Serverless matching engine, room logic, and dropout recovery |
| **Database** | Amazon DynamoDB | Persistent storage for rooms, participants, wishlists, and pairings |

*Region:* `ap-southeast-2` (Sydney) · *API Endpoint:* `https://sv7diodu0d.execute-api.ap-southeast-2.amazonaws.com`

---

## Repository Layout

```text
secret-santa-sorted-/
├── docs/
│   ├── aws-workflow.gif     # Animated AWS architecture workflow
│   ├── homepage.png         # App landing page screenshot
│   └── match-reveal.png     # Private match reveal screenshot
├── frontend/
│   ├── public/
│   │   ├── LOGO.png
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/                 # React components, API client, views & styling
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── LICENSE                  # MIT License
├── package-lock.json
└── README.md
```

---

## Local Development

### Prerequisites

* **Node.js 20+** and `npm`
* Access to the deployed API Gateway URL (or your own backend deployment)

### Run the Frontend

```bash
git clone [https://github.com/Shubh-0077/secret-santa-sorted-.git](https://github.com/Shubh-0077/secret-santa-sorted-.git)
cd secret-santa-sorted-/frontend
npm install
```

Create a `.env` file inside `frontend/` (excluded from Git via `.gitignore`):

```env
VITE_API_URL=[https://sv7diodu0d.execute-api.ap-southeast-2.amazonaws.com](https://sv7diodu0d.execute-api.ap-southeast-2.amazonaws.com)
VITE_USER_POOL_ID=<your-cognito-user-pool-id>
VITE_USER_POOL_CLIENT_ID=<your-cognito-client-id>
```

Start the dev server:

```bash
npm run dev
```

Open `http://localhost:5173`.

---

## Deploying to AWS Amplify

1. Open **AWS Amplify** in region **`ap-southeast-2`** and connect **`Shubh-0077/secret-santa-sorted-`** (`main` branch).
2. Set **Root directory** to `frontend` and **Framework** to `Vite`.
3. Confirm build settings:
   * Install command: `npm install`
   * Build command: `npm run build`
   * Output directory: `dist`
4. Add environment variables (`VITE_API_URL`, `VITE_USER_POOL_ID`, `VITE_USER_POOL_CLIENT_ID`) with the *Secret* checkboxes unchecked.
5. After deployment completes, add the live Amplify URL (**no trailing slash**) to **API Gateway → `secret-santa-api` → CORS → Access-Control-Allow-Origin** and click **Save**.

---

## Team (`cold start`)

Built for **WeMakeDevs × AWS Builder Center Winter Hacks 2026** (December 17–20, 2026):

| Member | Ownership |
| :--- | :--- |
| **Shubham Malkar** (`Shubh-0077`) | Team lead, AWS Amplify deployment, cloud architecture, and integration |
| **Tina Paria** (`tinaparia-21`) | Frontend UI/UX, Git workflow, API integration, and CORS setup |
| **Manav Rami** (`sleepy555`) | Serverless backend logic, matching and dropout-recovery engine |

---

## Limitations & Roadmap

* Backend Lambda functions and DynamoDB table definitions are currently provisioned directly in AWS (`ap-southeast-2`); packaging them as an AWS SAM / CDK template inside this repo is planned next.
* Automated email / WhatsApp reminders for room deadlines and order status nudges are on the roadmap.
* If environment variables are updated in AWS Amplify, a manual **Redeploy** is required so Vite injects the new values into the bundle.

---

## License

MIT License. See [LICENSE](LICENSE) for details.
