import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class QueuePage extends BasePage {
  readonly queuePosition: Locator;

  constructor(page: Page) {
    super(page);
    this.queuePosition = page.locator('.stat-value[aria-live="polite"]');
  }

  async waitForQueueCompletion() {
    // Wait for URL to change from /queue/* to /seats/*
    // The queue uses HTMX to auto-refresh and redirect
    await this.page.waitForURL(/\/seats\/.*/, { timeout: 15000 });
  }

  async getQueuePosition(): Promise<string> {
    return await this.queuePosition.textContent() || '';
  }
}
