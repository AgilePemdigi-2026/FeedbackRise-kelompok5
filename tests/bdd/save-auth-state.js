
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const BASE_URL = 'http://127.0.0.1:8000';

const authDirectory = path.join(__dirname, '.auth');
const authFile = path.join(authDirectory, 'user.json');

function waitForEnter(message) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question(message, () => {
            rl.close();
            resolve();
        });
    });
}

async function checkFirebaseAuth(page) {
    return await page.evaluate(async () => {
        const auth = window.__feedbackriseAuth;

        if (!auth) {
            return {
                authAvailable: false,
                currentUser: false,
                projectId: null,
                error: 'Firebase Auth tidak ditemukan pada halaman.'
            };
        }

        try {
            await auth.authStateReady();

            const user = auth.currentUser;

            return {
                authAvailable: true,
                currentUser: !!user,
                projectId: auth.app.options.projectId,
                uidAvailable: !!user?.uid,
                emailAvailable: !!user?.email
            };
        } catch (error) {
            return {
                authAvailable: true,
                currentUser: false,
                projectId: auth.app.options.projectId,
                error: error.message
            };
        }
    });
}

(async () => {
    let browser;

    try {
        fs.mkdirSync(authDirectory, {
            recursive: true
        });

        browser = await chromium.launch({
            headless: false
        });

        const context = await browser.newContext();

        const page = await context.newPage();

        // Buka halaman login, bukan langsung halaman Home
        await page.goto(`${BASE_URL}/login`, {
            waitUntil: 'domcontentloaded'
        });

        console.log('\n========================================');
        console.log('       LOGIN FIREBASE UNTUK BDD');
        console.log('========================================');
        console.log('Browser Playwright sudah dibuka.');
        console.log('Silakan login menggunakan akun Firebase.');
        console.log('Pastikan login berhasil dan halaman Home terbuka.');

        await waitForEnter(
            '\nSetelah login berhasil, tekan ENTER di terminal... '
        );

        console.log('\nMemeriksa status Firebase Auth...');

        let authInfo = null;
        const maxAttempts = 20;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            authInfo = await checkFirebaseAuth(page);

            console.log(
                `Pemeriksaan ${attempt}/${maxAttempts}:`,
                authInfo
            );

            if (
                authInfo.authAvailable &&
                authInfo.currentUser
            ) {
                break;
            }

            await page.waitForTimeout(1000);
        }

        if (!authInfo || !authInfo.authAvailable) {
            throw new Error(
                'Firebase Auth tidak ditemukan pada halaman. ' +
                'Pastikan window.__feedbackriseAuth sudah tersedia ' +
                'di resources/js/page/home.js dan jalankan npm run dev.'
            );
        }

        if (!authInfo.currentUser) {
            throw new Error(
                'Firebase currentUser masih null. ' +
                'Pastikan kamu benar-benar login pada browser Playwright ' +
                'yang terbuka, bukan pada browser Chrome biasa.'
            );
        }

        console.log('\nFirebase user berhasil terdeteksi.');
        console.log('Project ID:', authInfo.projectId);

        await context.storageState({
            path: authFile,
            indexedDB: true
        });

        console.log('\n========================================');
        console.log('     AUTH STATE BERHASIL DISIMPAN');
        console.log('========================================');
        console.log(authFile);

        await browser.close();

    } catch (error) {
        console.error('\nGagal menyimpan Firebase Auth state:');
        console.error(error.message);

        if (browser) {
            await browser.close();
        }

        process.exitCode = 1;
    }
})();
