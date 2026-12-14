# OFOS — Online Food Ordering System

**Egyptian Chinese University (ECU) | Software Engineering – Phase 2**

- **Live Deployment:** https://ofos-one.vercel.app/menu
- **Repository:** `Hamza-shrief/ofos-project`

## Repository Structure

```text
ofos-project/
├── ofos-site/          # Web application source code and test suite
├── docs/               # IEEE SRS documentation, grading rubric, and poster
├── demo/               # Demo video script and feature test checklist
├── .gitignore          # Ignored dependencies, build artifacts, and local files
└── README.md           # Project overview, setup instructions, and team guide
```

## Demo & Testing Credentials

- **Admin Account:** `admin@ofos.com` / `Admin@123`
- **Customer Account:** `customer@ofos.com` / `Customer@123`
- **Test Cards:**
  - Approved card: `4242 4242 4242 4242`
  - Declined card: `4000 0000 0000 0002`

## Local Setup & Running Tests

Navigate into `ofos-site/` to install dependencies, run the app locally, or execute tests:

```bash
cd ofos-site
npm install
npm run dev
```

To run the automated test suite inside `ofos-site/`:

```bash
npx vitest run
```

*(Adjust the start/test commands in `ofos-site/package.json` if your local scripts use custom names.)*

## Modules & Team Responsibilities

| Module / Area | Focus | Assigned Member (ID) | Jira Epics |
| :--- | :--- | :--- | :--- |
| **M1** | Authentication & Access Control | Logein Hussein Saber (`692400193`) | `EPIC-01`, `EPIC-02` |
| **M2** | Menu & Food Details | Roaa Ehab (`692400195`) | `EPIC-03` |
| **M3** | Shopping Cart | Tasneem Mahmoud (`692400299`) | `EPIC-04` |
| **M4** | Orders & Online Payment | Mariam Ahmed (`692400151`) | `EPIC-05`, `EPIC-06` |
| **M5** | Admin Food Management | Logein Mohammed (`692400119`) | `EPIC-07` |
| **M6** | Admin Orders, Transactions & Users | Rawan Ahmed (`692400294`) | `EPIC-08`–`EPIC-10` |
| **Core / QA / Docs** | Architecture, Tests, Docs & Demo | Hazem Shiref Mahmoud (`692400679`) | `EPIC-11` |

## Phase 2 Discussion Checklist

- [ ] All required rubric features and at least 5 tested modules are complete and verified.
- [ ] Website Demo Video recorded and tested across customer and admin workflows.
- [ ] Printed IEEE SRS, completed Phase 2 Grading Rubric, and optional poster (if included) ready.
- [ ] Every team member is prepared to explain their own work, requirements, design, and implementation.
