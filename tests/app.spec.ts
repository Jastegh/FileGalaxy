import { expect, test } from '@playwright/test'

test('core File Galaxy flow stays coherent', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: /Your files have relationships/i })).toBeVisible()
  await page.getByRole('button', { name: /Explore demo workspace/i }).click()

  await expect(page.getByText('Workspace overview', { exact: true })).toBeVisible()
  await expect(page.locator('.galaxy-node')).toHaveCount(38)

  await page.getByLabel(/App\.tsx, Code/i).click()
  await expect(page.getByRole('heading', { name: 'App.tsx' })).toBeVisible()
  await expect(page.getByText(/Main React workspace shell/i)).toBeVisible()

  const command = page.getByLabel('Search files or ask anything')
  await command.fill('Find everything related to the hackathon')
  await command.press('Enter')
  await expect(page.getByText('Where did I save that?', { exact: true })).toBeVisible()
  await expect(page.locator('.galaxy-node.is-emphasized').first()).toBeVisible()

  await page.locator('.sidebar').getByRole('button', { name: 'Downloads', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Downloads Health' })).toBeVisible()
  await expect(page.getByText(/Suggested organization/i)).toBeVisible()

  await page.locator('.sidebar').getByRole('button', { name: /^Duplicates/ }).click()
  await expect(page.getByRole('heading', { name: 'Duplicate Radar' })).toBeVisible()
  await expect(page.locator('.duplicate-group-card')).toHaveCount(3)

  await page.locator('.intelligence-tabs').getByRole('button', { name: /Versions/ }).click()
  await expect(page.getByRole('heading', { name: 'Likely Versions' })).toBeVisible()
  await expect(page.getByText('resume-FINAL.pdf', { exact: true })).toBeVisible()
  await expect(page.getByText('Newest', { exact: true })).toBeVisible()
})

test('view and grouping controls change the working explorer', async ({ page }) => {
  await page.goto('/?demo=1')
  await expect(page.locator('.galaxy-node')).toHaveCount(38)

  await page.getByLabel('View mode').getByTitle('List view').click()
  await expect(page.locator('.list-view')).toBeVisible()
  await expect(page.getByRole('cell', { name: /README\.md/i }).first()).toBeVisible()

  await page.locator('.workspace-toolbar').getByRole('button', { name: 'Galaxy', exact: true }).click()
  await page.getByTitle('Zoom in').click()
  await expect(page.locator('.galaxy-stage')).toHaveAttribute('style', /scale\(1\.1\)/)
  await page.getByLabel('Density').selectOption('Compact')
  await page.getByText('Group by').locator('..').getByRole('combobox').selectOption('Project')
  const projectCluster = page.getByRole('button', { name: /Focus Cursor Hackathon/i })
  await expect(projectCluster).toBeVisible()
  await projectCluster.click()
  await expect(page.getByText('Focused space', { exact: true })).toBeVisible()
  await page.locator('.project-summary-card').getByRole('button', { name: /Summarize/ }).click()
  await expect(page.getByText('Space summary', { exact: true })).toBeVisible()
})
