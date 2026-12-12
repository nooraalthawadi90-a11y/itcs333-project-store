'use strict';

function showSuccess(message) {
    hideBanner();
    const banner = document.getElementById('success-banner');
    if (!banner) return;
    banner.textContent = message;
    banner.style.display = 'block';
}

function hideSuccess() {
    const banner = document.getElementById('success-banner');
    if (banner) banner.style.display = 'none';
}


document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideBanner();
    hideSuccess();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    if (!res) return;

    const data = await res.json();
    if (res.ok) {
        window.location.href = '/catalog/index.html';
    } else {
        showBanner(data.error === 'INVALID_CREDENTIALS'
            ? 'Invalid username or password.'
            : `Login failed: ${data.error || 'Unknown error'}`);
    }
});


document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideBanner();
    hideSuccess();

    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-password-confirm').value;

    if (password !== confirm) {
        showBanner('Passwords do not match.');
        return;
    }

    const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    if (!res) return;

    const data = await res.json();
    if (res.status === 201) {
        document.getElementById('register-form').reset();
        showSuccess(`Account created for ${data.username}! You can now log in.`);
    } else if (res.status === 409) {
        showBanner('That username is already taken.');
    } else {
        showBanner(`Registration error: ${data.error || 'Please check your inputs.'}`);
    }
});
