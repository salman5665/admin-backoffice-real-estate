import { expect, test } from '@playwright/test';

test.describe('Real Estate Admin Back-office E2E Journey', () => {
  test('paginated table, search & empty state, add property, bulk action with confirmation, and audit history', async ({
    page,
  }) => {
    // 1. Load main Properties dashboard and verify server-side pagination (24 seeded items, 8/page = 3 pages)
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Property Rental & Resale Back-office/i })
    ).toBeVisible();
    await expect(page.getByText('Page 1 of 3')).toBeVisible();
    await expect(page.getByText(/Showing 1–8 of 24 properties/i)).toBeVisible();

    const table = page.getByRole('table');

    // 2. Navigate to Page 2 and back to Page 1
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByText('Page 2 of 3')).toBeVisible();
    await expect(page.getByText(/Showing 9–16 of 24 properties/i)).toBeVisible();

    await page.getByRole('button', { name: 'Prev' }).click();
    await expect(page.getByText('Page 1 of 3')).toBeVisible();

    // 3. Server-side search and empty-state recovery
    const searchInput = page.getByRole('searchbox', { name: 'Search properties' });
    await searchInput.fill('Worli');
    await expect(table.getByText('PROP-106')).toBeVisible();
    await expect(table.getByText('Worli Skyline Penthouse')).toBeVisible();
    await expect(page.getByText(/Showing 1–1 of 1 properties/i)).toBeVisible();

    await searchInput.fill('NONEXISTENT_LISTING_XYZ');
    await expect(page.getByRole('heading', { name: 'No properties found' })).toBeVisible();
    await page.getByRole('button', { name: 'Clear all filters' }).click();
    await expect(page.getByText('Page 1 of 3')).toBeVisible();

    // 4. Add a new property listing
    await page.getByRole('button', { name: 'Add Property' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.getByLabel('Property Title *').fill('Marine Drive Sea Loft');
    await page.getByLabel('City *').fill('Mumbai');
    await page.getByLabel('Locality *').fill('Marine Drive');
    await page.getByLabel(/Monthly Rent \(INR\) \*/i).fill('175000');
    await page.getByLabel('Area (sq.ft) *').fill('1850');
    await page.getByLabel('Assigned Agent *').fill('Riya Deshmukh');
    await page.getByLabel('Property Owner *').fill('Nikhil Parekh');

    await page.getByRole('button', { name: 'Create Property' }).click();
    await expect(page.getByText(/Created PROP-125 \(Marine Drive Sea Loft\)/i)).toBeVisible();
    await expect(table.getByText('PROP-125')).toBeVisible();

    // 5. Select two listings and run a Bulk Status Update with confirmation modal
    await table.getByRole('checkbox', { name: 'Select PROP-125' }).check();
    await table.getByRole('checkbox', { name: 'Select PROP-124' }).check();

    const bulkRegion = page.getByRole('region', { name: 'Bulk actions' });
    await expect(bulkRegion.getByText('2 properties selected')).toBeVisible();
    await bulkRegion.getByLabel('Bulk target status').selectOption('UNDER_OFFER');
    await bulkRegion.getByRole('button', { name: 'Apply Status' }).click();

    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    await expect(confirmDialog.getByText(/Update status to "Under Offer"\?/i)).toBeVisible();
    await expect(confirmDialog.getByText('PROP-125')).toBeVisible();
    await expect(confirmDialog.getByText('PROP-124')).toBeVisible();
    await confirmDialog.getByRole('button', { name: 'Confirm Update (2)' }).click();

    await expect(page.getByText(/Updated 2 properties to Under Offer/i)).toBeVisible();

    // 6. Inspect per-property Audit Trail modal for PROP-125
    await table.getByRole('button', { name: 'History for PROP-125' }).click();
    const auditModal = page.getByRole('dialog');
    await expect(auditModal.getByText('PROP-125 — Audit Trail')).toBeVisible();
    await expect(
      auditModal.getByText('Bulk updated status from AVAILABLE to UNDER_OFFER')
    ).toBeVisible();
    await auditModal.getByRole('button', { name: 'Close', exact: true }).click();

    // 7. Navigate to the dedicated Audit History page and filter by Bulk Status Update
    await page.getByRole('link', { name: 'Audit History' }).click();
    await expect(page).toHaveURL(/\/audit-history/);
    await expect(page.getByRole('heading', { name: 'Audit History' })).toBeVisible();

    await page.getByLabel('Filter by audit action').selectOption('BULK_STATUS_UPDATE');
    await expect(page.getByText('PROP-125').first()).toBeVisible();
    await expect(page.getByText('PROP-124').first()).toBeVisible();
    await expect(
      page.getByText('Bulk updated status from AVAILABLE to UNDER_OFFER').first()
    ).toBeVisible();
  });
});
