import { test, expect } from '@playwright/test';

test.describe('Student Onboarding & Application Flow', () => {

    test('should allow a student to login and view dashboard', async ({ page }) => {
        // Navigate to local app
        await page.goto('/');

        // Look for Role Toggle or navigation to Login
        await page.getByRole('button', { name: /login/i }).click();

        // Fill in Student Credentials
        await page.getByPlaceholder(/email/i).fill('student@test.com');
        await page.getByPlaceholder(/password/i).fill('Password123!');

        // Switch to STUDENT role tab if applicable (assuming Shadcn Tabs)
        await page.getByRole('tab', { name: /student/i }).click();

        await page.getByRole('button', { name: /continue/i }).click();

        // Verify successful redirect to student dashboard by checking URL and unique element
        await expect(page).toHaveURL(/\/student\/dashboard/);
        await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
    });

    test('should show validation errors on invalid login', async ({ page }) => {
        await page.goto('/login');
        await page.getByRole('tab', { name: /student/i }).click();

        await page.getByRole('button', { name: /continue/i }).click();

        // Assert Form Validation (zod)
        await expect(page.getByText(/email is required/i)).toBeVisible();
        await expect(page.getByText(/password is required/i)).toBeVisible();
    });
});
