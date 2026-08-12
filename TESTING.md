# Automated Testing Guide - Campus Connect India

This repository contains a comprehensive suite of tests encompassing Unit, Integration, End-to-End (E2E), and Load tests.

## Tools Overview
- **Vitest:** Used for all Backend Unit Tests and Frontend UI Components.
- **Playwright:** Handles multi-browser End-to-End User Flow testing.
- **Newman (Postman CLI):** Responsible for API schema and integration validation.
- **k6:** Simulated load and concurrency testing.

## Folder Structure
```text
/tests
  /unit/
     /backend/        # Express app testing (Vitest + supertest)
     /frontend/       # React components (Vitest + testing-library)
  /integration/       # Database transactions, Auth flows
  /api/               # Postman JSON collections and environments
  /e2e/               # Playwright automated browser flows
  /load/              # k6 stress testing scripts
```

## Running the Tests Local

1. **Install dependencies:**
   Make sure to run `npm install` in the root folder, and `npm install` inside the `/server` folder.
   
   Install Playwright browsers:
   ```bash
   npx playwright install --with-deps chromium
   ```

2. **Database Preparation:**
   Most tests expect a separate test database connection to prevent corrupting your local development db.
   Update the `.env` file to point `DATABASE_URL` to a test replica before running if needed.

3. **Commands:**
   Run everything (Unit + E2E):
   ```bash
   npm run test:all
   ```

   Run Backend & Frontend Unit tests only (Vitest Workspaces):
   ```bash
   npm run test:unit
   ```

   Run E2E UI Tests visually (Playwright UI):
   ```bash
   npx playwright test --ui
   ```

   Run Load Tests (k6 required on system):
   ```bash
   k6 run tests/load/drives-rush.js
   ```

## CI/CD Pipeline
A robust GitHub Actions workflow `.github/workflows/test.yml` automatically triggers on every Push or Pull Request to the `main` branch. It spins up a fresh PostgreSQL standard db, pushes the Prisma schema, and runs all matrix tests to guarantee stability before merge.

> Check out the `edge_cases_matrix.md` artifact to review the extensive 200+ specific vulnerabilities and boundary checks measured by this suite.
