import { test, expect } from '@playwright/test'

test('home loads', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/ResearchCompass/i)
  await expect(page.getByRole('heading', { name: /ResearchCompass/i })).toBeVisible()
})

test('navigate to planning', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /规划|Planning/i }).first().click()
  await expect(page).toHaveURL(/\/planning/)
})
