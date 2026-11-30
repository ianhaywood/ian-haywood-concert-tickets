import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class SeatSelectionPage extends BasePage {
  readonly arena: Locator;
  readonly seatRadios: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.arena = page.locator('div.arena');
    // Seat radio buttons - need to find available (enabled) ones
    this.seatRadios = page.locator('input[type="radio"]');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
  }

  async selectFirstAvailableSeat() {
    // Seats render with the arena; .all() below does not auto-wait
    await this.arena.waitFor({ state: 'visible' });

    // Get all seat radio buttons
    const allSeats = await this.seatRadios.all();

    // Find the first enabled seat
    for (const seat of allSeats) {
      const isEnabled = await seat.isEnabled();
      if (isEnabled) {
        await seat.check();
        return;
      }
    }

    throw new Error('No available seats found');
  }

  async clickContinue() {
    await this.continueButton.click();
  }
}
