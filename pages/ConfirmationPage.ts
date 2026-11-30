import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ConfirmationPage extends BasePage {
  readonly successMessage: Locator;
  public referenceValue: Locator;

  constructor(protected page: Page) {
    super(page);
    this.successMessage = page.getByText("You're going!");
    // Anchor on the visible "Reference" label, then take its sibling value
    this.referenceValue = page
      .locator('.stat')
      .filter({ has: page.getByText('Reference', { exact: true }) })
      .locator('.stat-value');
  }

}
