const {
    Before,
    After,
    Given,
    When,
    Then,
    setDefaultTimeout
} = require('@cucumber/cucumber');

const { chromium, expect } = require('@playwright/test');

const BASE_URL =
    process.env.BASE_URL || 'http://127.0.0.1:8000';

setDefaultTimeout(180000);

// ========================================
// BROWSER SETUP
// ========================================

Before(async function () {
    this.browser = await chromium.launch({
        headless: true
    });

    const storageStatePath = process.env.STORAGE_STATE;

    this.context = await this.browser.newContext(
        storageStatePath
            ? {
                storageState: storageStatePath
            }
            : {}
    );

    this.page = await this.context.newPage();

    this.apiResponse = null;
    this.apiResponseStatus = null;
    this.apiResponseText = null;
    this.apiResponseUrl = null;
    this.apiResponseHeaders = null;

    this.localPostRequests = [];

    // ====================================
    // CAPTURE API RESPONSE BODY BEFORE NAVIGATION
    // ====================================

    // Playwright kadang tidak bisa membaca response.body() setelah
    // halaman berpindah. Ambil body melalui route.fetch() sebelum
    // response diteruskan ke browser.
    this.page.route('**/api/github/issues', async route => {
        const request = route.request();
        let url;

        try {
            url = new URL(request.url());
        } catch (error) {
            await route.continue();
            return;
        }

        const isLocalApp =
            url.hostname === '127.0.0.1' ||
            url.hostname === 'localhost';

        if (
            !isLocalApp ||
            request.method().toUpperCase() !== 'POST'
        ) {
            await route.continue();
            return;
        }

        try {
            const upstreamResponse = await route.fetch();
            const responseBody = await upstreamResponse.body();

            this.apiResponseStatus =
                upstreamResponse.status();

            this.apiResponseUrl =
                request.url();

            this.apiResponseText =
                responseBody
                    ? responseBody.toString('utf8')
                    : '';

            this.apiResponseHeaders =
                await upstreamResponse.headers();

            console.log(
                '[BDD ROUTE CAPTURE]',
                this.apiResponseStatus,
                this.apiResponseUrl
            );

            console.log(
                '[BDD ROUTE BODY LENGTH]',
                this.apiResponseText.length
            );

            await route.fulfill({
                response: upstreamResponse
            });
        } catch (error) {
            console.error(
                '[BDD ROUTE CAPTURE ERROR]',
                error.message
            );

            try {
                await route.continue();
            } catch (continueError) {
                console.error(
                    '[BDD ROUTE CONTINUE ERROR]',
                    continueError.message
                );
            }
        }
    });

    // ====================================
    // CAPTURE LOCAL POST REQUEST
    // ====================================

    this.page.on('request', request => {
        let url;

        try {
            url = new URL(request.url());
        } catch (error) {
            return;
        }

        const isLocalApp =
            url.hostname === '127.0.0.1' ||
            url.hostname === 'localhost';

        if (
            isLocalApp &&
            request.method().toUpperCase() === 'POST'
        ) {
            this.localPostRequests.push(request);

            console.log(
                '[BDD POST REQUEST]',
                request.method(),
                request.url()
            );
        }
    });

    // ====================================
    // LOG JAVASCRIPT ERROR
    // ====================================

    this.page.on('pageerror', error => {
        console.log(
            '[BDD PAGE ERROR]',
            error.message
        );
    });

    this.page.on('console', message => {
        if (message.type() === 'error') {
            console.log(
                '[BDD CONSOLE ERROR]',
                message.text()
            );
        }
    });
});

// ========================================
// AFTER
// ========================================

After(async function () {
    if (this.browser) {
        await this.browser.close();
    }
});

// ========================================
// HELPER
// ========================================

function escapeRegex(value) {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );
}

function isLocalPostResponse(response) {
    let url;

    try {
        url = new URL(response.url());
    } catch (error) {
        return false;
    }

    const isLocalApp =
        url.hostname === '127.0.0.1' ||
        url.hostname === 'localhost';

    const path = url.pathname
        .replace(/\/+$/, '')
        .toLowerCase();

    const request = response.request();
    const requestBody = request.postData() || '';

    // Prioritaskan endpoint analisis GitHub Issues.
    const isGitHubIssueAnalysis =
        /\/api\/github\/issues$/.test(path) ||
        (
            /github/i.test(path) &&
            /(issue|analy)/i.test(path)
        ) ||
        (
            /github\.com/i.test(requestBody) &&
            /\/issues/i.test(requestBody)
        );

    return (
        isLocalApp &&
        request.method().toUpperCase() === 'POST' &&
        isGitHubIssueAnalysis
    );
}

// ========================================
// BACKGROUND
// ========================================

Given(
    'the user is on the Home page at {string}',
    async function (path) {
        await this.page.goto(
            `${BASE_URL}${path}`,
            {
                waitUntil: 'domcontentloaded'
            }
        );

        await expect(this.page).toHaveURL(
            new RegExp(`${escapeRegex(path)}$`)
        );

        // Firebase Auth memulihkan currentUser
        // secara asynchronous dari IndexedDB.
        await this.page.waitForTimeout(2000);

        const firebaseDatabaseNames =
            await this.page.evaluate(async () => {
                const databases =
                    await indexedDB.databases();

                return databases.map(
                    database => database.name
                );
            });

        console.log(
            '[BDD FIREBASE INDEXEDDB]',
            firebaseDatabaseNames
        );
    }
);

// ========================================
// GIVEN - INPUT DISPLAYED
// ========================================

Given(
    'the GitHub Issue input field is displayed',
    async function () {
        await expect(
            this.page.locator('#issueUrl')
        ).toBeVisible();
    }
);

// ========================================
// WHEN - VALID GITHUB ISSUE URL
// ========================================

When(
    'the user enters a valid GitHub repository Issues URL',
    async function () {
        await this.page
            .locator('#issueUrl')
            .fill(
                'https://github.com/microsoft/vscode/issues'
            );

        const issueLimit =
            this.page.locator('#issueLimit');

        if (await issueLimit.count()) {
            await issueLimit.fill('3');
        }
    }
);

// ========================================
// WHEN - EMPTY INPUT
// ========================================

When(
    'the user leaves the GitHub Issue input empty',
    async function () {
        await this.page
            .locator('#issueUrl')
            .fill('');
    }
);

// ========================================
// WHEN - ISSUE CANNOT BE PROCESSED
// ========================================

When(
    'the user enters a valid GitHub repository Issues URL that cannot be processed',
    async function () {
        await this.page
            .locator('#issueUrl')
            .fill(
                'https://github.com/feedbackrise-bdd-test/nonexistent-repository/issues'
            );

        const issueLimit =
            this.page.locator('#issueLimit');

        if (await issueLimit.count()) {
            await issueLimit.fill('3');
        }
    }
);

// ========================================
// WHEN - CLICK ANALYZE
// ========================================

When(
    'the user clicks the {string} button',
    async function (buttonName) {
        const button =
            this.page.locator('#analyzeButton');

        const issueInput =
            this.page.locator('#issueUrl');

        await expect(button).toBeVisible();

        // ====================================
        // EMPTY INPUT
        // ====================================

        const inputValue =
            await issueInput.inputValue();

        if (
            buttonName === 'Analyze' &&
            inputValue.trim() === ''
        ) {
            const postCountBefore =
                this.localPostRequests.length;

            await button.click();

            await this.page.waitForTimeout(300);

            expect(
                this.localPostRequests.length
            ).toBe(postCountBefore);

            return;
        }

        // ====================================
        // VALID INPUT
        // ====================================

        await expect(button).toBeEnabled();

        // Tunggu response sebelum tombol diklik.
        // Body response sudah ditangkap oleh page.route()
        // sebelum response diteruskan ke browser.

        const responsePromise =
            this.page.waitForResponse(
                response => isLocalPostResponse(response),
                {
                    timeout: 120000
                }
            ).then(response => ({
                type: 'response',
                response
            })).catch(error => ({
                type: 'response-timeout',
                error
            }));

        // ====================================
        // FIREBASE AUTH ERROR
        // ====================================

        const authErrorPromise =
            new Promise(resolve => {
                this.page.waitForFunction(
                    () => {
                        const status =
                            document.querySelector(
                                '#analysisStatus'
                            );

                        const text =
                            status?.textContent || '';

                        return /Session pengguna tidak ditemukan|Silakan login kembali/i.test(text);
                    },
                    {
                        timeout: 20000
                    }
                ).then(() => {
                    resolve({
                        type: 'auth-error'
                    });
                }).catch(() => {
                    // Tidak ada error autentikasi.
                });
            });

        await button.click({
            timeout: 15000
        });

        // ====================================
        // WAIT FOR RESPONSE OR AUTH ERROR
        // ====================================

        const result = await Promise.race([
            responsePromise,
            authErrorPromise
        ]);

        if (result.type === 'auth-error') {
            throw new Error(
                'Firebase Auth belum memulihkan currentUser. ' +
                'Browser BDD sudah memuat storageState, tetapi aplikasi ' +
                'masih menganggap pengguna belum login. Periksa pemulihan ' +
                'Firebase Auth di halaman Home.'
            );
        }

        if (result.type === 'response-timeout') {
            throw new Error(
                'Tidak ada response POST dari aplikasi dalam 120 detik. ' +
                'Periksa log [BDD CONSOLE ERROR] dan [BDD POST REQUEST].'
            );
        }

        const response = result.response;

        this.apiResponse = response;

        // Status, URL, dan body disimpan oleh route handler
        // sebelum browser melakukan navigasi.
        this.apiResponseStatus =
            this.apiResponseStatus ?? response.status();

        this.apiResponseUrl =
            this.apiResponseUrl || response.url();

        this.apiResponseText =
            this.apiResponseText || '';

        // ====================================
        // LOG RESPONSE CAPTURED BY ROUTE
        // ====================================

        const responseHeaders =
            this.apiResponseHeaders ||
            await response.allHeaders();

        console.log(
            '[BDD API RESPONSE]',
            this.apiResponseStatus,
            this.apiResponseUrl
        );

        console.log(
            '[BDD RESPONSE CONTENT-TYPE]',
            responseHeaders['content-type'] ||
            '(tidak tersedia)'
        );

        console.log(
            '[BDD RESPONSE BODY LENGTH]',
            this.apiResponseText.length
        );

        console.log(
            '[BDD RESPONSE BODY]',
            JSON.stringify(this.apiResponseText)
        );

        // Response sukses seharusnya berisi JSON.
        if (
            this.apiResponseStatus >= 200 &&
            this.apiResponseStatus < 300 &&
            this.apiResponseText.trim() === ''
        ) {
            throw new Error(
                'Response endpoint analisis GitHub Issues kosong. ' +
                'Periksa return response()->json(...) pada Laravel.'
            );
        }
    }
);

// ========================================
// THEN - GITHUB ISSUE INFORMATION
// ========================================

Then(
    'the system retrieves GitHub Issue information',
    async function () {
        expect(
            this.apiResponse,
            'Response dari aplikasi tidak ditemukan'
        ).not.toBeNull();

        expect(
            this.apiResponseStatus,
            `Request gagal: ${this.apiResponseText}`
        ).toBeGreaterThanOrEqual(200);

        expect(
            this.apiResponseStatus
        ).toBeLessThan(300);
    }
);

// ========================================
// THEN - AI SERVICE PROCESSING
// ========================================

Then(
    'the system processes the issues using AI Service',
    async function () {
        expect(
            this.apiResponse,
            'Response proses analysis tidak ditemukan'
        ).not.toBeNull();

        expect(
            this.apiResponseStatus,
            `AI Service gagal diproses: ${this.apiResponseText}`
        ).toBeGreaterThanOrEqual(200);

        expect(
            this.apiResponseStatus
        ).toBeLessThan(300);
    }
);

// ========================================
// THEN - ANALYSIS AND RECOMMENDATIONS
// ========================================

Then(
    'the system generates issue analysis and development recommendations',
    async function () {
        expect(
            this.apiResponseText,
            'Response analysis kosong'
        ).not.toBe('');

        // Analysis dan rekomendasi juga diverifikasi
        // melalui tampilan halaman analysis.
    }
);

// ========================================
// THEN - REDIRECT
// ========================================

Then(
    'the user is redirected to {string}',
    async function (path) {
        await this.page.waitForURL(
            `**${path}`,
            {
                timeout: 30000
            }
        );

        await expect(this.page).toHaveURL(
            new RegExp(`${escapeRegex(path)}$`)
        );
    }
);

// ========================================
// THEN - ANALYSIS RESULTS DISPLAYED
// ========================================

Then(
    'the analysis results are displayed',
    async function () {
        await expect(
            this.page.locator('#analysisDetails')
        ).toBeVisible({
            timeout: 30000
        });

        await expect(
            this.page.locator(
                '#topRecommendations .top-recommendation-card'
            ).first()
        ).toBeVisible({
            timeout: 30000
        });

        await expect(
            this.page.locator(
                '#detailTableBody tr'
            ).first()
        ).toBeVisible({
            timeout: 30000
        });
    }
);

// ========================================
// THEN - REQUIRED FIELD VALIDATION
// ========================================

Then(
    'the browser displays a required field validation message',
    async function () {
        const validationMessage =
            await this.page
                .locator('#issueUrl')
                .evaluate(
                    element => element.validationMessage
                );

        expect(validationMessage).not.toBe('');
    }
);

// ========================================
// THEN - FORM SUBMISSION PREVENTED
// ========================================

Then(
    'the form submission is prevented',
    async function () {
        const issueInput =
            this.page.locator('#issueUrl');

        const isInvalid =
            await issueInput.evaluate(
                element =>
                    element.validity.valueMissing
            );

        expect(isInvalid).toBe(true);

        // Pastikan URL tetap di Home.
        await expect(this.page).toHaveURL(
            new RegExp('/home$')
        );
    }
);

// ========================================
// THEN - USER REMAINS ON PAGE
// ========================================

Then(
    'the user remains on {string}',
    async function (path) {
        await expect(this.page).toHaveURL(
            new RegExp(`${escapeRegex(path)}$`)
        );
    }
);

// ========================================
// THEN - ERROR MESSAGE
// ========================================

Then(
    'the system displays an error message',
    async function () {
        const status =
            this.page.locator('#analysisStatus');

        await expect(status).toBeVisible({
            timeout: 30000
        });

        await expect(status).not.toBeEmpty();
    }
);

// ========================================
// THEN - ANALYZE BUTTON ENABLED AGAIN
// ========================================

Then(
    'the Analyze button is enabled again',
    async function () {
        await expect(
            this.page.locator('#analyzeButton')
        ).toBeEnabled({
            timeout: 30000
        });
    }
);