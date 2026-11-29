import { test, expect } from '@playwright/test';
import { ConcertListPage } from '../pages/ConcertListPage';
import { QueuePage } from '../pages/QueuePage';
import { SeatSelectionPage } from '../pages/SeatSelectionPage';
import { DetailsPage } from '../pages/DetailsPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';

test.describe('Concert Ticket Booking', () => {
  test('Complete concert ticket booking journey', async ({ page }) => {
    // Step 1: Navigate to home page
    const concertListPage = new ConcertListPage(page);
    await concertListPage.goto('/');

    // Step 2: Select first concert
    await concertListPage.selectFirstConcert();

    // Step 3: Wait for queue to complete
    const queuePage = new QueuePage(page);
    await queuePage.waitForQueueCompletion();

    // Step 4: Select an available seat
    const seatSelectionPage = new SeatSelectionPage(page);
    await seatSelectionPage.selectFirstAvailableSeat();
    await seatSelectionPage.clickContinue();

    // Step 5: Fill in details
    const detailsPage = new DetailsPage(page);
    const testEmail = `test-${Date.now()}@example.com`;
    await detailsPage.fillDetails('Test User', testEmail);
    await detailsPage.submitBooking();

    // Step 6: Assert confirmation and capture reference
    const confirmationPage = new ConfirmationPage(page);
    await confirmationPage.assertSuccess();

    // Capture reference (optional - for verification)
    const reference = await confirmationPage.getReference();
    console.log(`Booking reference: ${reference}`);
    expect(reference).toBeTruthy();
  });
});
