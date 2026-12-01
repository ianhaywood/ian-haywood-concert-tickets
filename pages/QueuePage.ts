import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class QueuePage extends BasePage {
  readonly queueHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.queueHeading = page.getByRole('heading', { name: "You're in the queue" });
  }

  async waitForQueueCompletion() {
    // The queue uses HTMX to auto-refresh and then moves the user on.
    // Confirm we reached the queue first so "hidden" can't pass before it loads.
    await this.queueHeading.waitFor({ state: 'visible' });
    await this.queueHeading.waitFor({ state: 'hidden' });
  }
}
