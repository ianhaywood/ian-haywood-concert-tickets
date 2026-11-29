import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ConfirmationPage extends BasePage {
  readonly successMessage: Locator;
  readonly referenceValue: Locator;

  constructor(page: Page) {
    super(page);
    this.successMessage = page.getByText("You're going!");
    // Reference is likely in a specific element - will need to check actual HTML
    // Using a generic locator that can be refined after seeing the actual page
    this.referenceValue = page.locator('text=/Reference:/').locator('..');
  }

  async getReference(): Promise<string | null> {
    // This will need to be refined based on actual page structure
    const element = await this.referenceValue.elementHandle();
    if (!element) return null;

    const text = await element.textContent();
    // Extract reference from text like "Reference: ABC123"
    const match = text?.match(/Reference:\s*(\S+)/);
    return match ? match[1] : text;
  }

  async assertSuccess() {
    await this.successMessage.waitFor();
  }
}
