import { test, expect } from '@playwright/test';

test.describe('KYB Flow', () => {
  test('complete KYB application flow', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[data-testid="email"]', 'test@example.com');
    await page.click('button:has-text("Send Code")');
    
    // Wait for OTP field to appear
    await page.waitForSelector('[data-testid="otp"]');
    await page.fill('[data-testid="otp"]', '123456');
    await page.click('button:has-text("Sign In")');

    // Should redirect to KYB wizard
    await page.waitForURL('/kyb');
    await expect(page.locator('h1')).toContainText('Business Verification');

    // Step 1: Company Information
    await page.fill('#company-name', 'Test Company S.L.');
    await page.fill('#company-tax-id', 'B12345674');
    await page.selectOption('#company-country', 'ES');
    await page.fill('#company-address', 'Calle Test, 123, 28001 Madrid, España');
    
    await page.click('button:has-text("Next")');

    // Step 2: Representatives
    await page.click('button:has-text("Add Representative")');
    
    await page.fill('[name="representatives.0.fullName"]', 'John Doe');
    await page.selectOption('[name="representatives.0.idType"]', 'DNI');
    await page.fill('[name="representatives.0.idNumber"]', '12345678Z');
    await page.fill('[name="representatives.0.role"]', 'CEO');
    await page.fill('[name="representatives.0.ownershipPct"]', '100');
    
    await page.click('button:has-text("Next")');

    // Step 3: Documents (simplified for testing)
    await page.click('button:has-text("Submit")');

    // Should redirect to status page
    await page.waitForURL('/kyb/status');
    await expect(page.locator('h1')).toContainText('Verification Status');

    // Should show pending status
    await expect(page.locator('text=Verification in Progress')).toBeVisible();
  });

  test('should show validation errors for incomplete form', async ({ page }) => {
    // Navigate directly to KYB (assuming logged in)
    await page.goto('/kyb');

    // Try to proceed without filling required fields
    await page.click('button:has-text("Next")');

    // Should show validation errors
    await expect(page.locator('text=Company name is required')).toBeVisible();
    await expect(page.locator('text=Tax ID is required')).toBeVisible();
  });

  test('should save draft automatically', async ({ page }) => {
    await page.goto('/kyb');

    // Fill some form data
    await page.fill('#company-name', 'Draft Company');
    
    // Wait for auto-save indication
    await expect(page.locator('text=Auto-saving')).toBeVisible({ timeout: 5000 });
    
    // Refresh page
    await page.reload();
    
    // Data should be preserved
    await expect(page.locator('#company-name')).toHaveValue('Draft Company');
  });

  test('accessibility: keyboard navigation', async ({ page }) => {
    await page.goto('/kyb');

    // Test keyboard navigation through form
    await page.keyboard.press('Tab'); // Focus first input
    await page.keyboard.press('Tab'); // Focus second input
    await page.keyboard.press('Tab'); // Focus third input
    
    // Should be able to navigate with keyboard
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });
});