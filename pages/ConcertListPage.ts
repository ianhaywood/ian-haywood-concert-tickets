import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ConcertListPage extends BasePage {
  readonly getTicketsButtons: Locator;

  constructor(page: Page) {
    super(page);
    this.getTicketsButtons = page.getByRole('link', { name: 'Get tickets' });
  }

  async selectConcertByIndex(index: number) {
    const buttons = this.getTicketsButtons.all();
    const button = (await buttons)[index];
    await button.click();
  }

  async selectFirstConcert() {
    await this.selectConcertByIndex(0);
  }
}
