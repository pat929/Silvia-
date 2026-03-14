import { chromium } from 'playwright';
import path from 'path';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();

const BASE = 'http://localhost:3000';
const OUT = '/tmp/screenshots';
import { mkdirSync } from 'fs';
mkdirSync(OUT, { recursive: true });

async function shot(name, url, setup) {
  await page.goto(url, { waitUntil: 'networkidle' });
  if (setup) await setup(page);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  console.log(`✓ ${name}`);
}

// 1. Login page
await shot('01-login', `${BASE}/login`);

// 2. Log in as admin
await page.goto(`${BASE}/login`);
await page.fill('input[type="email"]', 'admin@silvia.local');
await page.fill('input[type="password"]', 'admin123');
await page.click('button[type="submit"]');
await page.waitForURL(`${BASE}/admin/dashboard`, { timeout: 8000 });

// 3. Admin dashboard
await shot('02-admin-dashboard', `${BASE}/admin/dashboard`);

// 4. Customers list
await shot('03-admin-customers', `${BASE}/admin/customers`);

// 5. First customer detail (Nick Danforth — most sessions)
const firstRow = await page.locator('table tbody tr:first-child a').getAttribute('href');
if (firstRow) await shot('04-admin-customer-detail', `${BASE}${firstRow}`);

// 6. Service requests
await shot('05-admin-requests', `${BASE}/admin/requests`);

// 7. Resource library
await shot('06-admin-library', `${BASE}/admin/library`);

// 8. Log out and log in as customer
await page.goto(`${BASE}/login`);
await page.fill('input[type="email"]', 'nick.danforth@example.com');
await page.fill('input[type="password"]', 'welcome123');
await page.click('button[type="submit"]');
await page.waitForURL(`${BASE}/portal`, { timeout: 8000 });

// 9. Portal home
await shot('07-portal-home', `${BASE}/portal`);

// 10. Portal profile
await shot('08-portal-profile', `${BASE}/portal/profile`);

// 11. Portal requests
await shot('09-portal-requests', `${BASE}/portal/requests`);

// 12. Portal library
await shot('10-portal-library', `${BASE}/portal/library`);

await browser.close();
console.log('All screenshots saved to /tmp/screenshots/');
