import { expect } from "@playwright/test";
import { petclinicTest } from "./petclinic.fixtures";

petclinicTest.use({ viewport: { width: 390, height: 844 } });

petclinicTest("mobile menu navigates between pages and signs out", async ({ page, loginPage }) => {
  await page.goto("/");
  await loginPage.login("susi", "susi");

  const menuButton = page.getByRole("button", { name: /open main menu/i });
  await expect(menuButton).toBeVisible();
  await menuButton.click();

  const mobileMenu = page.locator("#mobile-menu");
  await expect(mobileMenu).toBeVisible();
  await expect(mobileMenu.getByRole("link", { name: /home/i })).toBeVisible();
  await expect(mobileMenu.getByRole("link", { name: /owners/i })).toBeVisible();
  await expect(mobileMenu.getByRole("link", { name: /veterinarians/i })).toBeVisible();
  await expect(mobileMenu.getByText(/signed in as.*susi smith/i)).toBeVisible();

  await mobileMenu.getByRole("link", { name: /owners/i }).click();
  await expect(page).toHaveURL(/\/owners$/);
  await expect(mobileMenu).toBeHidden();

  await page.getByLabel(/last name/i).fill("Davis");
  await page.getByRole("button", { name: /find/i }).click();
  await expect(page.getByRole("table", { name: /owners/i })).toBeVisible();
});
