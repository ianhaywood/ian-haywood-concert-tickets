# Concert Tickets E2E Tests

Playwright E2E tests for the Bob Tickets concert booking application (https://tickets.bob-productions.dev/).

## Prerequisites

- Node.js (v18 or higher)
- npm
- Git

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/ianhaywood/ian-haywood-concert-tickets.git
cd ian-haywood-concert-tickets
npm ci
npx playwright install
```

On a clean Linux machine, use `npx playwright install --with-deps` instead to also install the browsers' system libraries (this may prompt for `sudo`).

## Running the Tests

Run all tests in Chromium, Firefox, and WebKit:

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
2. **Queue Handling** - Waits for the queue heading to appear and disappear as the queue completes
3. **Seat Selection** - Dynamically finds and selects the first available seat
4. **Details Entry** - Fills in required user details (name and email)
5. **Confirmation** - Verifies the confirmed seat matches the selected seat and captures the booking reference

## Queue and Seat Handling

### Queue Handling

The app uses a randomized queue system where users start at a random position and count down. The queue page uses HTMX for auto-refresh.

**Implementation:**

- Waits for the queue heading to become visible, confirming the queue page loaded
- Then waits for the heading to become hidden, indicating the queue has completed
- Does NOT use hardcoded timeouts or `waitForTimeout()`; the waits use Playwright's configured timeout

```typescript
await this.queueHeading.waitFor({ state: 'visible' });
await this.queueHeading.waitFor({ state: 'hidden' });
```

### Seat Selection

The seat map randomly assigns which seats are available on each page load. Seats are represented as radio buttons.

**Implementation:**

- Retrieves all seat radio buttons using `page.locator('input[type="radio"]').all()`
- Iterates through seats to find the first one where `locator.isEnabled()` returns true
- Does NOT hard-code specific seat IDs or positions
- Automatically selects the first available seat
- Captures the selected value from `output[name="picked"]` for comparison with the confirmation page

```typescript
const allSeats = await this.seatRadios.all();
for (const seat of allSeats) {
  const isEnabled = await seat.isEnabled();
  if (isEnabled) {
    await seat.check();
    const pickedSeat = (await this.pickedSeat.textContent())?.trim();
    if (!pickedSeat) {
      throw new Error('Selected seat was not reported by the seat picker');
    }
    return pickedSeat;
  }
}
```

## Project Structure

```
ian-haywood-concert-tickets/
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
├── eslint.config.js
├── .prettierrc
├── tsconfig.json
├── package.json
└── README.md
```

## Assumptions

- At least one seat will be available when the seat map loads
- The queue is expected to complete within the configured test timeout (30 seconds)
- Network connectivity is stable
- The app is available at https://tickets.bob-productions.dev

## Known Limitations

- Covers the successful booking journey and invalid email submissions, but not other error scenarios (e.g., no seats available)
- Only tests one concert (the first in the list) - could be parameterized to test all concerts
- Phone field is optional and not filled in during the test
- Every test runs against the live demo app and creates a real booking; nothing is cleaned up afterwards
- Each email validation test repeats the full concert → queue → seat journey in `beforeEach`, so the suite takes roughly 10s per test per browser
- Some locators still rely on styling classes (`div.arena`, `.stat`, `.stat-value`) because the app exposes no test IDs for those elements

## What I'd Improve With More Time

### Reliability and locators

- **Replace the seat loop with a single filtered locator.** `selectFirstAvailableSeat()` calls `.all()` and then checks `isEnabled()` on each seat. That needs an explicit wait for the arena, because `.all()` doesn't auto-wait. A filtered locator such as `page.getByRole('radio', { disabled: false })` would auto-wait and need less code.
- **Pick a random available seat instead of the first one**, so different parts of the seat map get exercised across runs.
- **Ask the developers for `data-testid` attributes** for the seat map and confirmation values, so the tests don't depend on styling classes.
- **Select a concert by name, not by index.** Filtering the card by its heading would make the test say which concert it books, and it would keep working if the list order changes.
- **Make the queue checks stronger.** Assert that the queue position counts down and that the URL changes to `/seats/<concert>`, rather than only waiting for the heading to disappear.

### Coverage

- **Cover the "no seats available" case** by mocking the seat map response with `page.route()`, so the failure path can be tested on demand rather than waiting for it to happen by chance.
- **Add form validation tests** for a missing full name, plus valid and invalid phone numbers.
- **Run the journey for every concert** by parameterising the test over the concert list.
- **Add accessibility checks** (for example `@axe-core/playwright`) on each step of the journey.

### Speed and structure

- **Stop repeating the queue for every validation test.** With more time I'd go straight to the details step, either by navigating to it directly, reusing saved `storageState`, or setting up through an API, if the app supports any of these.
- **Use custom Playwright fixtures for the page objects** (`test.extend`) instead of creating them by hand in `beforeEach`.
- **Generate unique test data per run**, for example with a timestamp or Faker, so bookings on the shared environment can be told apart.

### Tooling and CI

- **Add a GitHub Actions workflow** that runs lint, format check, type check and the tests on every push, and saves the HTML report and traces as artifacts.
- **Pin the Node version** with `.nvmrc` or `engines` in `package.json`, so a clean machine gets the same setup.
- **Point the tests at a dedicated test environment** instead of making real bookings on the live demo app.

## AI Usage

### Tools Used

- **Devin (Cognition, in Devin Desktop)**: Used to read the guidance page and the app's HTML, plan the approach, scaffold the project (Playwright, TypeScript, ESLint, Prettier), write the first version of the page objects, test and README, and debug the first failing runs. Also used to review the README against the code.

### Where I Changed, Corrected or Rejected the AI's Output

- **Booking reference capture.** The AI's first `getReference()` searched for any text matching `/reference/i`, swallowed errors in a `try/catch` and returned `null` if nothing was found. The test passed but logged `Booking reference: Reference`, so it was reading the label rather than the value. I replaced it with a locator anchored on the `Reference` label's `.stat` container, asserted its format with `toHaveText(/^[0-9A-F]{8}$/)`, and recorded it with `testInfo.annotations` so it shows in the HTML report.
- **Queue wait.** The AI's first version waited for the URL `/seat/`, but the real path is `/seats/`, so the first run timed out. I replaced the URL wait with waiting for the "You're in the queue" heading to be visible and then hidden. Waiting for it to be visible first means the hidden check can't pass before the queue page has even loaded.
- **Seat selection.** I added a wait for the arena before calling `.all()`, because `.all()` doesn't auto-wait. I also made the method return the seat shown in `output[name="picked"]`, so the test can check that the confirmation page shows the same seat.
- **Assertions.** I moved assertions out of the page objects and into the test, using `expect(...)` so they auto-retry.
- **Coverage.** I added email validation tests and extended the config to Firefox and WebKit.
- **Tooling fixes.** The AI wrote a flat ESLint config into a file named `.eslintrc.json`, which ESLint 9+ doesn't read; it was renamed to `eslint.config.js`. TypeScript 7 conflicted with `typescript-eslint`'s peer dependency, so TypeScript is pinned to 5.x.

### What I Wrote Myself

- The confirmation page locators and the reference/seat assertions
- The queue wait approach and the seat confirmation check
- The `beforeEach` structure and the email validation tests
- The choice of Page Object Model, auto-retrying assertions and the Playwright review rules the code was checked against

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

The project uses strict TypeScript configuration. Playwright doesn't type-check when it runs tests, so check types separately:

```bash
npm run typecheck
```

## License

ISC
