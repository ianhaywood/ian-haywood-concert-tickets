import { expect, test } from '@playwright/test';
import { ConcertListPage } from '../pages/ConcertListPage';
import { QueuePage } from '../pages/QueuePage';
import { SeatSelectionPage } from '../pages/SeatSelectionPage';
import { DetailsPage } from '../pages/DetailsPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';

test.describe('Concert Ticket Booking', () => {
  let detailsPage: DetailsPage;
  let confirmationPage: ConfirmationPage;

  // Shared journey: home page -> concert -> queue -> seat -> details form
  test.beforeEach(async ({ page }) => {
    const concertListPage = new ConcertListPage(page);
    await concertListPage.goto('/');
    await concertListPage.selectFirstConcert();

    await new QueuePage(page).waitForQueueCompletion();

    const seatSelectionPage = new SeatSelectionPage(page);
    await seatSelectionPage.selectFirstAvailableSeat();
    await seatSelectionPage.clickContinue();

    detailsPage = new DetailsPage(page);
    confirmationPage = new ConfirmationPage(page);
  });

  test('Complete concert ticket booking journey', async ({}, testInfo) => {
    const testEmail = `test-${Date.now()}@example.com`;
    await detailsPage.fillDetails('Test User', testEmail);
    await detailsPage.submitBooking();

    await expect(confirmationPage.successMessage).toBeVisible();
    await expect(confirmationPage.referenceValue).toHaveText(/^[0-9A-F]{8}$/);
    const reference = (await confirmationPage.referenceValue.innerText()).trim();

    testInfo.annotations.push({ type: 'booking-reference', description: reference });
  });

  test.describe('Email validation', () => {
    // The browser's validation bubble is not in the DOM, so assert on the input's validity state.
    // Messages are Chrome's wording.
    const invalidEmails = [
      { email: '', message: 'Please fill out this field.' },
      { email: 'plainaddress', message: "Please include an '@' in the email address. 'plainaddress' is missing an '@'." },
      { email: '@example.com', message: "Please enter a part followed by '@'. '@example.com' is incomplete." },
      { email: 'user@', message: "Please enter a part following '@'. 'user@' is incomplete." },
    ];

    for (const { email, message } of invalidEmails) {
      test(`rejects invalid email "${email}"`, async () => {
        await detailsPage.fillDetails('Test User', email);
        await detailsPage.submitBooking();

        await expect(detailsPage.emailInput).toHaveJSProperty('validity.valid', false);
        await expect(detailsPage.emailInput).toHaveJSProperty('validationMessage', message);
        await expect(confirmationPage.successMessage).toBeHidden();
      });
    }
  });
});
