import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { expect } from '@playwright/test';

export class ConfirmationPage extends BasePage {
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.successMessage = page.getByText("You're going!");
  }

  async assertSuccess() {
    await expect(this.successMessage).toBeVisible();
  }

  async getReference(): Promise<string | null> {
    // Try to find reference - this is optional and may fail if structure changes
    try {
      // Look for any element containing "Reference" text
      const referenceLocator = this.page.getByText(/reference/i);
      const isVisible = await referenceLocator.isVisible().catch(() => false);
      if (isVisible) {
        const text = await referenceLocator.textContent();
        // Extract reference from text
        const match = text?.match(/[A-Z0-9]{3,}/);
        return match ? match[0] : text;
      }
    } catch {
      // If we can't find the reference, that's okay - the test still passes
    }
    return null;
  }
}
