// add to cart
async function loadCart() {
    try {
        let response = await apiFetch('/api/cart');
        if (response == null) {
            return;
        }

        if (response.status == 200) {
            let cart = await response.json();
            showCart(cart);
        } else if (response.status == 401) {
            document.querySelector('#cart-list').textContent = 'Please login first.';
        } else {
            alert('Error loading cart.');
        }
    } catch (error) {
        alert('Error loading cart.');
    }
}

// show cart
function showCart(cart) {
    let list = document.querySelector('#cart-list');
    list.innerHTML = '';
    document.querySelector('#cart-total').textContent = `Total: $${cart.total}`;

    if (cart.data.length == 0) {
        list.textContent = 'Your cart is empty.';
        return;
    }

    cart.data.forEach(item => {
        let block = document.createElement('div');
        block.className = 'card';
        block.innerHTML = `
            <p>Product number: ${item.product_id}</p>
            <p>Price: $${item.unit_price}</p>
            <p>Subtotal: $${item.subtotal}</p>
            <input type="number" value="${item.qty}">
            <button class="update" data-id="${item.id}">Update</button>
            <button class="delete" data-id="${item.id}">Delete</button>
        `;
        list.appendChild(block);

        block.querySelector('.update').addEventListener('click', updateItem);
        block.querySelector('.delete').addEventListener('click', removeItem);
    });
}

// fix quantity
async function updateItem(e) {
    let id = e.target.dataset.id;
    let input = e.target.parentNode.querySelector('input');
    let value = input.value.trim();

    if (value == '' || isNaN(value) || !isFinite(value) || parseInt(value) < 1) {
        alert('Quantity must be 1 or more');
        return;
    }

    try {
        let response = await apiFetch('/api/cart/' + id, {
            method: 'PATCH',
            body: JSON.stringify({ qty: parseInt(value) })
        });
        if (response == null) {
            return;
        }

        if (response.status == 200) {
            loadCart();
        } else {
            alert('Could not update the quantity.');
        }
    } catch (error) {
        alert('Could not update the quantity.');
    }
}

// delete from cart
async function removeItem(e) {
    let id = e.target.dataset.id;

    try {
        let response = await apiFetch('/api/cart/' + id, { method: 'DELETE' });
        if (response == null) {
            return;
        }

        if (response.status == 200) {
            loadCart();
        } else {
            alert('Could not delete the item.');
        }
    } catch (error) {
        alert('Could not delete the item.');
    }
}

document.addEventListener('DOMContentLoaded', loadCart);
