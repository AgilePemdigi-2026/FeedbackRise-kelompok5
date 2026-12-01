const fs = require('fs');
const path = require('path');
const { Before, After, Given, When, Then, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, expect } = require('@playwright/test');

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:8000';
const historyApi = new URL(process.env.HISTORY_API_PATH || '/api/history', baseUrl);
const defaultAuthStatePath = path.resolve(__dirname, '../.auth/user.json');

setDefaultTimeout(20000);

const savedAnalyses = [
    {
        id: 'history-vscode',
        repository: 'microsoft/vscode',
        createdAt: '2026-11-01T09:00:00Z',
        data: {
            repository: 'microsoft/vscode',
            total_issues: 3,
            analysis: {
                overall_summary: 'The editor slows down when opening large files.',
                recommendations: [{
                    rank: 1,
                    category: 'Editor performance',
                    summary: 'The editor slows down when opening large files.',
                    recommendation: 'Load large files in chunks.',
                    issue_count: 3,
                    percentage: 100,
                    issue_numbers: [1, 2, 3]
                }]
            }
        }
    },
    {
        id: 'history-laravel',
        repository: 'laravel/framework',
        createdAt: '2026-11-02T09:00:00Z',
        data: {
            repository: 'laravel/framework',
            total_issues: 3,
            analysis: {
                overall_summary: 'Queue workers sometimes stop after losing their connection.',
                recommendations: [{
                    rank: 1,
                    category: 'Queue worker recovery',
                    summary: 'Queue workers sometimes stop after losing their connection.',
                    recommendation: 'Reconnect queue workers after transient connection failures.',
                    issue_count: 3,
                    percentage: 100,
                    issue_numbers: [1, 2, 3]
                }]
            }
        }
    }
];

function resolveStorageState() {
    const configured = process.env.HISTORY_STORAGE_STATE || process.env.STORAGE_STATE;
    if (configured) {
        return configured;
    }

    if (fs.existsSync(defaultAuthStatePath)) {
        return defaultAuthStatePath;
    }

    return null;
}

async function mockHistoryService(page, world, status, historyItems = savedAnalyses) {
    await page.route(
        url => url.origin === historyApi.origin && url.pathname === historyApi.pathname,
        async route => {
            if (route.request().method() !== 'GET') {
                await route.fallback();
                return;
            }

            world.historyListStatus = status;
            if (status !== 200) {
                await route.fulfill({
                    status,
                    json: { message: 'History request failed' }
                });
                return;
            }

            await route.fulfill({
                status: 200,
                json: { history: historyItems }
            });
        }
    );
}

Before({ tags: '@history' }, async function ({ pickle }) {
    const isGuestScenario = pickle.tags.some(tag => tag.name === '@guest');
    const storageState = isGuestScenario ? null : resolveStorageState();

    if (!isGuestScenario && !storageState) {
        throw new Error(
            'File sesi login BDD tidak ditemukan. Jalankan "node tests/bdd/save-auth-state.js" ' +
            'atau atur HISTORY_STORAGE_STATE ke file sesi Playwright akun Firebase.'
        );
    }

    this.historyBrowser = await chromium.launch({ headless: true });
    const context = await this.historyBrowser.newContext(
        storageState ? { storageState } : {}
    );
    this.historyPage = await context.newPage();
    this.historyListStatus = null;
});

After({ tags: '@history' }, async function () {
    await this.historyBrowser?.close();
});

Given('two saved analyses are available', async function () {
    await mockHistoryService(this.historyPage, this, 200, savedAnalyses);
});

Given('no saved analyses are available', async function () {
    await mockHistoryService(this.historyPage, this, 200, []);
});

Given('the history service cannot load saved analyses', async function () {
    await mockHistoryService(this.historyPage, this, 500);
});

Given('the user is not signed in', async function () {
    // Konteks browser untuk skenario @guest dibuat tanpa storageState.
});

When('the user opens History from the navigation', async function () {
    const page = this.historyPage;
    const historyUrl = new URL('/history', baseUrl).href;
    await page.goto(new URL('/home', baseUrl).href, { timeout: 8000 });

    const historyLink = page.locator('header').getByRole('link', {
        name: 'History',
        exact: true
    });

    const [documentResponse] = await Promise.all([
        page.waitForResponse(
            response => response.url() === historyUrl &&
                response.request().isNavigationRequest(),
            { timeout: 8000 }
        ),
        historyLink.click({ timeout: 8000 })
    ]);

    expect(
        documentResponse.status(),
        'GET /history harus mengembalikan HTTP 200.'
    ).toBe(200);
    await expect(page).toHaveURL(historyUrl);
});

When('the user navigates directly to {string}', async function (targetPath) {
    await this.historyPage.goto(new URL(targetPath, baseUrl).href, { timeout: 8000 });
});

async function expectHistoryRequest(world, expectedStatus = 200) {
    await expect.poll(() => world.historyListStatus ?? null, {
        message: 'History belum memanggil GET ' + historyApi.pathname + '.'
    }).toBe(expectedStatus);
}

Then('History shows the total count {string}', async function (expectedCountText) {
    await expectHistoryRequest(this, 200);
    await expect(this.historyPage.locator('#historyCount')).toHaveText(expectedCountText);
});

Then('History shows {string}', async function (repository) {
    await expectHistoryRequest(this, 200);
    await expect(this.historyPage.getByText(repository, { exact: true })).toBeVisible();
});

Then('History hides {string}', async function (repository) {
    await expect(this.historyPage.getByText(repository, { exact: true })).toBeHidden();
});

When('the user searches History for {string}', async function (keyword) {
    const search = this.historyPage.getByRole('searchbox', {
        name: 'Search your analysis',
        exact: true
    });
    await search.fill(keyword);
});

Then('History shows the empty search message {string}', async function (message) {
    await expect(this.historyPage.locator('#historyNoResult')).toBeVisible();
    await expect(this.historyPage.locator('#historyNoResult')).toHaveText(message);
});

Then('History shows the empty state message {string}', async function (message) {
    await expectHistoryRequest(this, 200);
    await expect(this.historyPage.locator('#historyEmpty')).toBeVisible();
    await expect(this.historyPage.locator('#historyEmpty p')).toHaveText(message);
});

When('the user opens the result for {string}', async function (repository) {
    const card = this.historyPage.locator('article.history-card')
        .filter({ has: this.historyPage.getByText(repository, { exact: true }) });
    await card.getByRole('button', { name: 'View Results', exact: true }).click();
});

Then('the selected analysis appears on {string}', async function (targetPath) {
    const page = this.historyPage;
    await expect(page).toHaveURL(new URL(targetPath, baseUrl).href);
    for (const name of [
        'Analysis results and feedback recommendations',
        'Top 3 Priority Issues & Developer Recommendations',
        'Detail'
    ]) {
        await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
});

Then('the result includes the recommendation for {string}', async function (repository) {
    const entry = savedAnalyses.find(item => item.repository === repository);
    if (!entry) {
        throw new Error('Issue fixture tidak ditemukan untuk ' + repository);
    }

    const recommendation = entry.data.analysis.recommendations[0];
    await expect(this.historyPage.locator('#topIssueTitle'))
        .toHaveText(recommendation.category);
    await expect(this.historyPage.getByRole('cell', {
        name: recommendation.recommendation,
        exact: true
    })).toBeVisible();
});

Then('History shows the load error {string}', async function (message) {
    await expectHistoryRequest(this, 500);
    await expect(this.historyPage.locator('.history-error')).toHaveText(message);
});

Then('the user stays on {string}', async function (targetPath) {
    await expect(this.historyPage).toHaveURL(new URL(targetPath, baseUrl).href);
});

Then('the unauthenticated user is redirected to {string}', async function (targetPath) {
    await expect(this.historyPage).toHaveURL(new URL(targetPath, baseUrl).href, {
        timeout: 15000
    });
});
