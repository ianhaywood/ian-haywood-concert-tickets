import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DetailsPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly bookTicketButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByLabel('Full name');
    this.emailInput = page.getByLabel('Email');
    this.phoneInput = page.getByLabel('Phone');
    this.bookTicketButton = page.getByRole('button', { name: 'Book ticket' });
  }

  async fillDetails(name: string, email: string, phone?: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    if (phone) {
      await this.phoneInput.fill(phone);
    }
  }

  async submitBooking() {
    await this.bookTicketButton.click();
  }
}
