const { test, expect } = require('@playwright/test');

test.describe('Admin Trip Management', () => {
  
  test.beforeEach(async ({ page }) => {
    // Disable preloader for tests
    await page.addInitScript(() => {
      window.sessionStorage.setItem('skipPreloader', 'true');
    });

    // Login as admin
    await page.goto('/login');
    
    // Wait for preloader to disappear (just in case)
    await expect(page.locator('text=Loading Experience')).not.toBeVisible({ timeout: 10000 });

    // Fill login form
    await page.fill('input[name="identifier"]', 'admin@cuckoo.com');
    await page.fill('input[name="password"]', 'admin123');
    
    // Click login and wait for navigation
    await page.click('button[type="submit"]');
    
    // Check for login errors first
    const errorToast = page.locator('.toast-error'); // Assuming toast class, or look for text
    // We can't easily know the class without seeing ToastContext, but we can look for common error text if it appears
    
    // Use expect toHaveURL which retries and works better for SPAs
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
  });

  test('should create, edit, and manage a trip', async ({ page }) => {
    // Navigate to Admin Trips
    await page.goto('/admin/trips');
    
    // 1. Create a new trip
    await page.click('text=+ Create Trip');
    
    const tripName = `Test Trip ${Date.now()}`;
    await page.fill('input[placeholder="Trip Name"]', tripName);
    
    // Select Custom Package
    await page.check('text=Create Custom Package for this Trip');
    
    // Fill Custom Package Details
    await page.fill('input[placeholder="Package Title"]', `Custom Package ${Date.now()}`);
    await page.fill('input[placeholder="Destination"]', 'Test Destination');
    
    // Dates
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const startDate = tomorrow.toISOString().split('T')[0];
    const endDate = nextWeek.toISOString().split('T')[0];
    
    await page.fill('input[type="date"][placeholder*="Start Date"]', startDate);
    await page.fill('input[type="date"][placeholder*="End Date"]', endDate);
    
    // Other fields
    await page.fill('input[placeholder="Max Participants"]', '10');
    await page.fill('input[placeholder="Total Package Cost (₹)"]', '50000');
    await page.fill('input[placeholder="Amount Received (₹)"]', '10000');
    
    // Submit
    await page.click('button:has-text("Create Trip")');
    
    // Verify trip created
    await expect(page.locator(`h3:has-text("${tripName}")`)).toBeVisible();
    
    // 2. Edit the trip
    // Find the trip card and click edit button (Edit2 icon)
    const tripCard = page.locator(`div.bg-gray-900:has(h3:has-text("${tripName}"))`);
    await tripCard.locator('button[title="Edit"]').click();
    
    // Change Trip Name
    const newTripName = `${tripName} Updated`;
    await page.fill('input[placeholder="Trip Name"]', newTripName);
    
    // Update
    await page.click('button:has-text("Update Trip")');
    
    // Verify update
    await expect(page.locator(`h3:has-text("${newTripName}")`)).toBeVisible();
    
    // 3. Manage Trip (Change Status and Payment)
    await tripCard.locator('a:has-text("Manage")').click();
    
    // Wait for Trip Summary page
    await page.waitForURL(/\/admin\/trips\/\d+/);
    
    // Change Status to Ongoing
    // The select is near the top
    await page.selectOption('select', 'ongoing');
    
    // Verify status badge updated
    await expect(page.locator('span:has-text("ongoing")')).toBeVisible();
    
    // 4. Fill pending fields (Payment)
    // Look for "Edit Payment Details" button.
    // In TripSummary.jsx: <button ... title="Edit Payment Details">
    await page.click('button[title="Edit Payment Details"]');
    
    // Fill Amount Received
    // The input is inside the payment form.
    // We need to clear it first or just fill it.
    // The input is: <input type="number" value={paymentForm.amount_received} ... />
    // It's the second input in the form (first is total package cost).
    // We can target it by label "Amount Received"
    await page.fill('label:has-text("Amount Received") + div input', '20000');
    
    // Save
    // Button text is "Save Changes" with Save icon
    await page.click('button:has-text("Save Changes")');

    // Verify balance updated
    // Total 50000, Received 20000 -> Balance 30000
    // The balance is displayed as ₹30,000
    await expect(page.locator('text=₹30,000')).toBeVisible();
  });
});
