import { Page } from '@playwright/test';

export class BasePage {
  constructor(protected page: Page) {}

  async goto(path: string) {
    return this.page.goto(path);
  }

  async waitForUrl(url: string | RegExp) {
    return this.page.waitForURL(url);
  }
}
