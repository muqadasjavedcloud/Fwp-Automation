# FWP Regression Automation

Playwright + JavaScript regression suite for [fwp.daticsai.com](https://fwp.daticsai.com).  
Covers happy paths across all core modules to speed up regression cycles.

---

## Project Structure

```
FWP Regression/
├── pages/                        # Page Object Models (POM)
│   ├── LoginPage.js
│   ├── AddFundPage.js
│   ├── AddOrganizationPage.js
│   ├── AddPeoplePage.js
│   └── AddTaskPage.js
│
├── tests/
│   ├── auth/
│   │   └── login.spec.js         # TC-LOGIN-001
│   ├── funds/
│   │   └── addFund.spec.js       # TC-FUND-001
│   ├── organizations/
│   │   └── addOrganization.spec.js  # TC-ORG-001
│   ├── people/
│   │   └── addPeople.spec.js     # TC-PEOPLE-001
│   └── tasks/
│       └── addTask.spec.js       # TC-TASK-001
│
├── playwright.config.js
├── package.json
└── .env                          # NOT committed — see setup below
```

---

## Test Coverage

| Module       | Test ID        | Description                                      |
|--------------|----------------|--------------------------------------------------|
| Login        | TC-LOGIN-001   | Successful login with valid admin credentials    |
| Fund         | TC-FUND-001    | Add new fund through all 6 steps (positive flow) |
| Organization | TC-ORG-001     | Add new organization with mandatory fields       |
| People       | TC-PEOPLE-001  | Add new person via modal with mandatory fields   |
| Task Mgmt    | TC-TASK-001    | Add new task with name, assignee, and status     |

---

## Setup

**1. Clone and install:**
```bash
git clone https://github.com/muqadasjavedcloud/Fwp-Automation.git
cd Fwp-Automation
npm install
npx playwright install chromium
```

**2. Create a `.env` file** in the project root:
```env
BASE_URL=https://fwp.daticsai.com
ADMIN_EMAIL=admin@fwp.com
ADMIN_PASSWORD=secret
```

---

## Running Tests

```bash
# Run all tests
npm test

# Run a specific module
npm run test:login
npm run test:funds
npm run test:organizations
npm run test:people
npm run test:tasks

# Run all with browser visible
npm run test:headed

# Open HTML report after a run
npm run test:report
```

---

## Tech Stack

- [Playwright](https://playwright.dev/) v1.60
- JavaScript (CommonJS)
- Page Object Model pattern
- dotenv for credential management
