import { auth, db } from '../firebase';

import {
    onAuthStateChanged,
    signOut
} from 'firebase/auth';

import {
    doc,
    getDoc
} from 'firebase/firestore';


document.addEventListener('DOMContentLoaded', function () {

    const profileButton = document.getElementById('profileButton');
    const profileMenu = document.getElementById('profileMenu');
    const logoutButton = document.getElementById('logoutButton');
    const usernameElement = document.getElementById('navbarUsername');


    // =========================
    // USERNAME FROM FIRESTORE
    // =========================

    onAuthStateChanged(auth, async (user) => {

        if (!user) {
            window.location.href = '/login';
            return;
        }

        if (!usernameElement) return;

        try {

            const userDoc = await getDoc(
                doc(db, 'users', user.uid)
            );

            if (userDoc.exists()) {

                const userData = userDoc.data();

                usernameElement.textContent =
                    userData.username || user.displayName || 'User';

            } else {

                // Fallback jika dokumen Firestore belum tersedia
                usernameElement.textContent =
                    user.displayName || 'User';

                console.warn(
                    'User profile tidak ditemukan di Firestore.'
                );

            }

        } catch (error) {

            console.error(
                'Gagal mengambil username dari Firestore:',
                error
            );

            usernameElement.textContent =
                user.displayName || 'User';

        }

    });


    // =========================
    // PROFILE DROPDOWN
    // =========================

    if (profileButton && profileMenu) {

        profileButton.addEventListener('click', function (event) {

            event.stopPropagation();

            const isOpen = profileMenu.classList.toggle('show');

            profileButton.setAttribute(
                'aria-expanded',
                String(isOpen)
            );

        });


        // Tutup dropdown ketika klik di luar

        document.addEventListener('click', function (event) {

            if (
                !profileButton.contains(event.target) &&
                !profileMenu.contains(event.target)
            ) {

                profileMenu.classList.remove('show');

                profileButton.setAttribute(
                    'aria-expanded',
                    'false'
                );

            }

        });


        // Tutup dropdown dengan tombol Escape

        document.addEventListener('keydown', function (event) {

            if (event.key === 'Escape') {

                profileMenu.classList.remove('show');

                profileButton.setAttribute(
                    'aria-expanded',
                    'false'
                );

            }

        });

    }


    // =========================
    // LOGOUT
    // =========================

    if (logoutButton) {

        logoutButton.addEventListener('click', async function () {

            const confirmed = confirm(
                'Apakah kamu yakin ingin logout?'
            );

            if (!confirmed) return;

            try {

                await signOut(auth);

                window.location.href = '/login';

            } catch (error) {

                console.error('Logout error:', error);

                alert('Logout gagal. Silakan coba kembali.');

            }

        });

    }

});