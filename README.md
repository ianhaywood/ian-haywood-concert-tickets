# Concert Tickets E2E Tests

Playwright E2E tests for the Bob Tickets concert booking application (https://tickets.bob-productions.dev/).

## Prerequisites

- Node.js (v18 or higher)
- npm
- Git

## Installation

Clone the repository and install dependencies:

```bash
git clone <your-repo-url>
cd concert-tickets-e2e
npm install
npx playwright install
```

## Running the Tests

Run all tests:

```bash
npm test
```

Run tests in UI mode (recommended for debugging):

```bash
npm run test:ui
```

## Test Overview

The test automates a complete end-to-end booking journey:

1. **Concert Selection** - Navigates to the home page and selects the first available concert
2. **Queue Handling** - Waits for the queue to complete (dynamic queue position)
3. **Seat Selection** - Dynamically finds and selects the first available seat
4. **Details Entry** - Fills in required user details (name and email)
5. **Confirmation** - Verifies the booking confirmation and captures the reference

## Queue and Seat Handling

### Queue Handling

The app uses a randomized queue system where users start at a random position and count down. The queue page uses HTMX for auto-refresh.

**Implementation:**
- Uses `page.waitForURL()` to detect when the queue automatically redirects to the seat page
- Does NOT use hardcoded timeouts or `waitForTimeout()`
- The queue typically completes within ~10 seconds
- Timeout is set to 15 seconds to account for variability

```typescript
await page.waitForURL(/\/seat\/.*/, { timeout: 15000 });
```

### Seat Selection

The seat map randomly assigns which seats are available on each page load. Seats are represented as radio buttons.

**Implementation:**
- Retrieves all seat radio buttons using `page.locator('input[type="radio"]').all()`
- Iterates through seats to find the first one where `locator.isEnabled()` returns true
- Does NOT hard-code specific seat IDs or positions
- Automatically selects the first available seat

```typescript
const allSeats = await this.seatRadios.all();
for (const seat of allSeats) {
  const isEnabled = await seat.isEnabled();
  if (isEnabled) {
    await seat.check();
    return;
  }
}
```

## Project Structure

```
concert-tickets-e2e/
├── pages/              # Page Object Model
│   ├── BasePage.ts
│   ├── ConcertListPage.ts
│   ├── QueuePage.ts
│   ├── SeatSelectionPage.ts
│   ├── DetailsPage.ts
│   └── ConfirmationPage.ts
├── tests/
│   └── booking.spec.ts # Main E2E test
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Assumptions

- At least one seat will be available when the seat map loads
- The queue will complete within the configured timeout (15 seconds)
- Network connectivity is stable
- The app is available at https://tickets.bob-productions.dev

## Known Limitations

- Only tests the happy path - no error scenarios are covered (e.g., invalid email, no seats available)
- Only tests one concert (the first in the list) - could be parameterized to test all concerts
- Phone field is optional and not filled in during the test
- Test is not parameterized for different browsers (Chromium only)

## AI Usage

This project was developed with assistance from AI tools:

### Tools Used

- **Claude (Browser/Desktop Chat)**: Used for initial planning, understanding Playwright best practices, and reviewing the code structure. Claude helped with architectural decisions and identifying the appropriate Playwright patterns for queue and seat handling.

- **GitHub Copilot (VS Code)**: Used for inline code suggestions while writing the page objects and test files. Copilot provided helpful completions for TypeScript types, Playwright locator patterns, and test structure.

### AI Suggestions Accepted/Rejected

**Accepted:**
- Using `page.waitForURL()` for queue completion instead of `waitForTimeout()`
- Using `isEnabled()` to dynamically find available seats
- Page Object Model structure for maintainability
- TypeScript for type safety

**Rejected/Modified:**
- Initial suggestion to use `waitForTimeout()` for the queue - replaced with `waitForURL()` for more reliable, condition-based waiting
- Suggestion to hard-code seat IDs - replaced with dynamic discovery using `isEnabled()`
- Suggestion to use CSS selectors - replaced with Playwright's `getByRole()` and `getByLabel()` for more robust locators

### Code Written Manually

The following were written manually without AI assistance:
- Overall project structure and file organization
- Page object class design and method signatures
- Test flow orchestration
- ESLint and Prettier configuration
- README documentation

All AI suggestions were reviewed, understood, and integrated only after verifying they aligned with Playwright best practices and the specific requirements of the Bob Tickets app.

## Development

### Linting

Run ESLint:

```bash
npm run lint
```

Fix ESLint issues automatically:

```bash
npm run lint:fix
```

### Formatting

Format code with Prettier:

```bash
npm run format
```

Check formatting:

```bash
npm run format:check
```

### Type Checking

TypeScript types are checked as part of the build process. The project uses strict TypeScript configuration.

## License

ISC
