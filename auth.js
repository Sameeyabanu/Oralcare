/**
 * auth.js — Shared authentication UI helper for OralCareAI
 *
 * Navigation Flow:
 *   • New users → Register page → Login page → Home page → other pages
 *   • Non-logged-in users are redirected to register.html from all content pages
 *   • register.html and login.html remain accessible without login
 *
 * Requirement 4 (Admin Login):
 *   • Admin-only pages (admin_dashboard.html, admin_stats.html) redirect
 *     non-admin visitors to login.html immediately client-side.
 *   • This is a UX guard; the real security is enforced server-side via
 *     @admin_required decorator on all /api/admin/* endpoints.
 *
 * Include this on any page with these optional IDs:
 *   #loginBtn        — Login anchor (hidden when logged in)
 *   #userProfile     — Wrapper shown when logged in
 *   #userAvatar      — <img> filled with avatar URL
 *   #userName        — <span> filled with display name
 *   #adminNavLink    — Admin link shown only to admins
 *   #logoutBtn       — Triggers logout on click
 */
(function () {
    'use strict';

    // Pages that only admins may view
    var ADMIN_ONLY_PAGES = ['admin_dashboard.html', 'admin_stats.html'];

    // Pages accessible without login (public/informational pages)
    var PUBLIC_PAGES = [
        'register.html', 'login.html', 'forgot_password.html',
        'index.html', 'about.html', 'contact.html',
        'diseases.html', 'howto.html', 'getstarted.html',
        'oral-care-tips.html'
    ];

    // Pages that REQUIRE login (feature/protected pages)
    var LOGIN_REQUIRED_PAGES = [
        'analyze.html', 'dashboard.html', 'appointment.html'
    ];

    function currentPage() {
        return window.location.pathname.split('/').pop() || 'index.html';
    }

    document.addEventListener('DOMContentLoaded', function () {
        var isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
        var userType = sessionStorage.getItem('userType') || '';
        var page = currentPage();

        // Block non-admins from admin pages
        if (ADMIN_ONLY_PAGES.indexOf(page) !== -1) {
            if (!isLoggedIn || userType !== 'admin') {
                sessionStorage.setItem('redirectAfterLogin', page);
                window.location.replace('login.html?redirect=admin');
                return;
            }
        }

        // Only redirect to login from pages that explicitly require authentication
        if (!isLoggedIn && LOGIN_REQUIRED_PAGES.indexOf(page) !== -1) {
            sessionStorage.setItem('redirectAfterLogin', page);
            window.location.replace('login.html');
            return;
        }

        // Navbar UI state
        var loginBtn = document.getElementById('loginBtn');
        var userProfile = document.getElementById('userProfile');
        var adminNavLink = document.getElementById('adminNavLink');
        var userName = document.getElementById('userName');
        var userAvatar = document.getElementById('userAvatar');
        var logoutBtn = document.getElementById('logoutBtn');

        if (!isLoggedIn) {
            if (loginBtn) loginBtn.style.display = '';
            if (userProfile) userProfile.style.display = 'none';
            return;
        }

        // Logged in — build profile display
        var email = sessionStorage.getItem('userEmail') || '';
        var storedName = sessionStorage.getItem('userName') || '';
        var displayName = storedName || email;

        if (loginBtn) loginBtn.style.display = 'none';

        if (userProfile) {
            userProfile.style.display = 'flex';
            if (userName) userName.textContent = displayName;
            if (userAvatar) {
                userAvatar.src =
                    'https://ui-avatars.com/api/?name=' +
                    encodeURIComponent(displayName) +
                    '&background=0066cc&color=fff&rounded=true';
            }
        }

        // Show admin link only for admins
        if (userType === 'admin' && adminNavLink) {
            adminNavLink.style.display = 'inline-block';
        }

        // Wire logout button
        if (logoutBtn) {
            logoutBtn.onclick = function () {
                sessionStorage.clear();
                // After logout redirect to register page (entry point)
                window.location.href = 'register.html';
            };
        }
    });
})();
