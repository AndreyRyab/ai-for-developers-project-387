import type { Page } from '@playwright/test';
import { expect, test } from './app.ts';

// The server uses the real time, so the scenarios take their date and slots from the page.
// The last offered date cannot start or leave the booking window during the run.
async function openLastDay(visitor: Page) {
  await visitor.goto('/');
  await visitor.getByRole('link', { name: 'Go as a visitor' }).click();
  await visitor.getByRole('combobox', { name: 'Meeting type' }).selectOption('long-session');
  await expect(visitor.getByRole('button', { name: '17:30', exact: true }).last()).toBeVisible();
  const date = await visitor.getByRole('heading', { level: 3 }).last().innerText();
  return { date, day: visitor.getByRole('list', { name: date, exact: true }) };
}

test('main: a visitor books a slot and the calendar owner sees the meeting', async ({ browser }) => {
  const owner = await browser.newPage({ timezoneId: 'Europe/London' });
  await owner.goto('/');
  await owner.getByRole('link', { name: 'Go as a calendar owner' }).click();
  const schedule = owner.getByRole('region', { name: 'Upcoming meetings' });
  await expect(schedule.getByText('No upcoming meetings so far')).toBeVisible();

  const visitor = await browser.newPage({ timezoneId: 'America/New_York' });
  const { date, day } = await openLastDay(visitor);
  await day.getByRole('button', { name: '10:00', exact: true }).click();
  const dialog = visitor.getByRole('dialog', { name: 'Book Long session' });
  await expect(dialog).toContainText(date);
  await expect(dialog).toContainText('10:00–10:30');
  await expect(dialog).toContainText('Europe/Belgrade');
  await dialog.getByRole('textbox', { name: 'Title' }).fill('Product demo');
  await dialog.getByRole('textbox', { name: 'Description' }).fill('Walk through the new release');
  await dialog.getByRole('button', { name: 'Confirm booking' }).click();

  const receipt = visitor.getByRole('status').filter({ hasText: 'Booking confirmed' });
  await expect(receipt).toContainText(date);
  await expect(receipt).toContainText('10:00–10:30');
  await expect(receipt).toContainText('Europe/Belgrade');
  await expect(day.getByText('Occupied · 10:00–10:30')).toBeVisible();
  await expect(day.getByRole('button', { name: '10:00', exact: true })).toHaveCount(0);

  await owner.reload();
  const meetings = schedule.getByRole('list', { name: date, exact: true }).getByRole('listitem');
  await expect(meetings).toHaveCount(1);
  await expect(meetings).toContainText('Product demo');
  await expect(meetings).toContainText('10:00–10:30');

  const description = meetings.getByText('Walk through the new release');
  await expect(description).toBeHidden();
  await meetings.getByText('Booking description').click();
  await expect(description).toBeVisible();
  await meetings.getByText('Booking description').click();
  await expect(description).toBeHidden();

  // The meeting type description stays in its own section, apart from the booking description.
  await expect(owner.getByRole('region', { name: 'Meeting types' })).toContainText('A longer meeting.');
  await expect(schedule).not.toContainText('A longer meeting.');
  // Another visitor sees the slot as occupied but not the booking description.
  const other = await browser.newPage();
  const { day: otherDay } = await openLastDay(other);
  await expect(otherDay.getByText('Occupied · 10:00–10:30')).toBeVisible();
  await expect(other.locator('main')).not.toContainText(/Product demo|Walk through the new release/);
});

test('adjacent: a visitor who loses a slot keeps the text, sees no private details, and books the next one', async ({ browser }) => {
  const first = await browser.newPage();
  const second = await browser.newPage();
  const { date, day: firstDay } = await openLastDay(first);
  const { day: secondDay } = await openLastDay(second);
  const firstDialog = first.getByRole('dialog');
  const secondDialog = second.getByRole('dialog');
  await firstDay.getByRole('button', { name: '10:00', exact: true }).click();
  await firstDialog.getByRole('textbox', { name: 'Title' }).fill('Private portfolio');
  await firstDialog.getByRole('textbox', { name: 'Description' }).fill('Draft budget');
  await secondDay.getByRole('button', { name: '10:00', exact: true }).click();
  await secondDialog.getByRole('textbox', { name: 'Title' }).fill('Interview follow-up');
  await secondDialog.getByRole('textbox', { name: 'Description' }).fill('Interview notes');

  await firstDialog.getByRole('button', { name: 'Confirm booking' }).click();
  await expect(first.getByRole('status').filter({ hasText: 'Booking confirmed' })).toBeVisible();
  const refreshed = second.waitForResponse('**/api/availability?*');
  await secondDialog.getByRole('button', { name: 'Confirm booking' }).click();
  await expect(second.getByRole('alert')).toContainText('Another visitor booked this time.');
  expect(await (await refreshed).text()).not.toMatch(/Private portfolio|Draft budget/);
  await expect(secondDay.getByText('Occupied · 10:00–10:30')).toBeVisible();
  await expect(second.locator('main')).not.toContainText(/Private portfolio|Draft budget/);
  await expect(secondDay.getByRole('button', { name: '10:15', exact: true })).toHaveCount(0);

  await secondDay.getByRole('button', { name: '10:30', exact: true }).click();
  await expect(secondDialog).toContainText('10:30–11:00');
  await expect(secondDialog.getByRole('textbox', { name: 'Title' })).toHaveValue('Interview follow-up');
  await expect(secondDialog.getByRole('textbox', { name: 'Description' })).toHaveValue('Interview notes');
  await secondDialog.getByRole('button', { name: 'Confirm booking' }).click();
  const receipt = second.getByRole('status').filter({ hasText: 'Booking confirmed' });
  await expect(receipt).toContainText(date);
  await expect(receipt).toContainText('10:30–11:00');
});
