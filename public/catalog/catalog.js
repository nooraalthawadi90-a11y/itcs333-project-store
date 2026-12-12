// Load categories
async function loadCategories() {
    try {
        const res = await apiFetch('/api/catalog/categories');

        if (!res) return;

        if (res.status === 200) {
            const body = await res.json();
            const category = document.getElementById('category');

            for (let c of body.data) {
                const option = document.createElement('option');
                option.value = c.id;
                option.textContent = c.name;
                category.appendChild(option);
            }
        } else {
            showBanner('Error loading categories.');
        }
    } catch (error) {
        showBanner('Error loading categories.');
    }
}

document.addEventListener('DOMContentLoaded', loadCategories);

// Load products
async function loadCatalogProducts() {
    const list = document.getElementById('catalog-products');

    try {
const search = document.getElementById('search').value.trim();
const category = document.getElementById('category').value;

const url = '/api/catalog/products?q=' +
    encodeURIComponent(search) + '&category_id=' + category;

const res = await apiFetch(url);

        if (!res) return;

        if (res.status === 200) {
            const body = await res.json();

            list.innerHTML = '';

            if (!body.data || body.data.length === 0) {
                list.innerHTML = '<p>No products found.</p>';
                return;
            }

            body.data.forEach(product => {
                const card = document.createElement('div');
                card.className = 'card';

                card.innerHTML = `
                    <h3>${escapeHtml(product.name)}</h3>
                    <p>Price: $${Number(product.price).toFixed(2)}</p>
                    <p>Stock: ${product.stock}</p>
                    <button type="button" data-id="${product.id}">
                        View Details
                    </button>
                    <button type="button" class="add-cart" data-id="${product.id}">
                        Add to Cart
                    </button>
                `;
const button = card.querySelector('button');

button.addEventListener('click', function() {
    loadProductDetails(product.id);
});

card.querySelector('.add-cart').addEventListener('click', function() {
    addToCart(product.id);
});
                list.appendChild(card);
            });
        } else {
            showBanner('Error loading products.');
        }
    } catch (error) {
        showBanner('Error loading products.');
    }
}

document.addEventListener('DOMContentLoaded', loadCatalogProducts);
// Search products
document.getElementById('search-form').addEventListener('submit', function(e) {
    e.preventDefault();
    hideBanner();
    loadCatalogProducts();
});

// Filter products
document.getElementById('category').addEventListener('change', function() {
    hideBanner();
    loadCatalogProducts();
});
// View product details
async function loadProductDetails(id) {
    const details = document.getElementById('product-details');

    hideBanner();
    details.innerHTML = '';

    try {
        const res = await apiFetch('/api/catalog/products/' + id);

        if (!res) return;

        if (res.status === 200) {
            const product = await res.json();

            details.innerHTML = `
                <h3>${escapeHtml(product.name)}</h3>
                <p>ID: ${product.id}</p>
                <p>Category ID: ${product.category_id}</p>
                <p>Price: $${Number(product.price).toFixed(2)}</p>
                <p>Stock: ${product.stock}</p>
            `;
        } else if (res.status === 404) {
            details.textContent = 'Product not found.';
        } else {
            showBanner('Error loading product details.');
        }
    } catch (error) {
        showBanner('Error loading product details.');
    }
}

// Add product to cart
async function addToCart(productId) {
    hideBanner();
    const res = await apiFetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, qty: 1 })
    });

    if (!res) return;

    if (res.status === 201 || res.status === 200) {
        alert('Added to cart.');
    } else if (res.status === 401) {
        alert('Please login first.');
    } else {
        showBanner('Could not add the product to the cart.');
    }
}

// Show logged-in user (Hello + username + Logout)
async function loadUser() {
    const userInfo = document.getElementById('user-info');
    const usernameEl = document.getElementById('username');
    if (!userInfo || !usernameEl) return;

    const res = await apiFetch('/api/auth/me');
    if (!res || !res.ok) return;

    const user = await res.json();
    usernameEl.textContent = user.username;
    userInfo.style.display = 'inline';

    // Show Admin link (admins only)
    const adminLink = document.getElementById('admin-link');
    if (adminLink && Number(user.is_admin) === 1) {
        adminLink.style.display = 'inline';
    }
}

// Logout and go to the login page
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async function() {
        const res = await apiFetch('/api/auth/logout', { method: 'POST' });
        if (res && res.ok) {
            window.location.href = '/m1_auth/index.html';
        }
    });
}

document.addEventListener('DOMContentLoaded', loadUser);