// ============================================
// BOX BITE - Swiggy UI Functionality
// ============================================

// State
let foodsData = [];
let cartData = [];
let currentCategory = 'all';

// DOM Elements
const foodGrid = document.getElementById('foodGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const categoryItems = document.querySelectorAll('.category-item');
const searchInput = document.getElementById('searchInput');

const cartLink = document.getElementById('cart-link');
const closeCartBtn = document.getElementById('closeCart');
const cartOverlay = document.getElementById('cartOverlay');
const cartSidebar = document.getElementById('cartSidebar');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotalValue = document.getElementById('cartTotalValue');
const cartCount = document.getElementById('cart-count');

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    fetchFoods();
    fetchCart();
    setupEventListeners();
});

function setupEventListeners() {
    // Category Filtering
    categoryItems.forEach(item => {
        item.addEventListener('click', (e) => {
            categoryItems.forEach(c => c.classList.remove('active'));
            const target = e.currentTarget;
            target.classList.add('active');
            currentCategory = target.getAttribute('data-filter');
            filterAndRenderFoods();
        });
    });

    // Search Filtering
    searchInput.addEventListener('input', () => {
        filterAndRenderFoods();
    });

    // Cart Sidebar Toggles
    if(cartLink) {
        cartLink.addEventListener('click', (e) => {
            e.preventDefault();
            openCart();
        });
    }

    if(closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if(cartOverlay) cartOverlay.addEventListener('click', closeCart);
}

// ============================================
// FOODS API & RENDERING
// ============================================

async function fetchFoods() {
    try {
        if(loadingSpinner) loadingSpinner.classList.remove('hidden');
        const res = await fetch('/api/foods');
        const data = await res.json();
        if (data.success) {
            foodsData = data.data;
            filterAndRenderFoods();
        }
    } catch (err) {
        console.error('Error fetching foods:', err);
        if(foodGrid) foodGrid.innerHTML = '<p style="text-align:center;width:100%;">Failed to load food items. Please try again later.</p>';
    } finally {
        if(loadingSpinner) loadingSpinner.classList.add('hidden');
    }
}

function filterAndRenderFoods() {
    if(!foodGrid) return;
    const searchTerm = searchInput.value.toLowerCase();
    
    const filtered = foodsData.filter(food => {
        const matchesCategory = currentCategory === 'all' || food.type === currentCategory;
        const matchesSearch = food.name.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
    });

    renderFoods(filtered);
}

function renderFoods(foods) {
    if(!foodGrid) return;

    if (foods.length === 0) {
        foodGrid.innerHTML = '<p style="text-align:center;width:100%;grid-column:1/-1;">No food items found.</p>';
        return;
    }

    foodGrid.innerHTML = foods.map(food => `
        <div class="food-card">
            <div class="food-img-container">
                <img src="${food.image}" alt="${food.name}">
                <div class="food-rating">
                    <i class="fas fa-star"></i> ${food.rating || '4.5'}
                </div>
            </div>
            <div class="food-details">
                <h3>${food.name}</h3>
                <div class="food-type">${food.type === 'vegetarian' ? '🥗 Vegetarian' : food.type === 'seafood' ? '🐟 Seafood' : '🍗 Non-Veg'}</div>
                <div class="food-footer">
                    <div class="food-price">₹${food.price}</div>
                    <button class="add-btn" onclick="addToCart(${food.id}, '${food.name}', ${food.price}, '${food.image}')">ADD</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ============================================
// CART API & RENDERING
// ============================================

async function fetchCart() {
    try {
        const res = await fetch('/api/cart');
        const data = await res.json();
        if (data.success) {
            cartData = data.data;
            renderCart();
        }
    } catch (err) {
        console.error('Error fetching cart:', err);
    }
}

async function addToCart(id, name, price, image) {
    try {
        const res = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, name, price, image, quantity: 1 })
        });
        const data = await res.json();
        if (data.success) {
            cartData = data.data;
            renderCart();
            openCart();
        }
    } catch (err) {
        console.error('Error adding to cart:', err);
    }
}

async function updateCartQuantity(id, currentQty, delta) {
    const newQty = currentQty + delta;
    
    try {
        if (newQty <= 0) {
            const res = await fetch(`/api/cart/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) { cartData = data.data; renderCart(); }
        } else {
            const res = await fetch(`/api/cart/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantity: newQty })
            });
            const data = await res.json();
            if (data.success) { cartData = data.data; renderCart(); }
        }
    } catch (err) {
        console.error('Error updating cart:', err);
    }
}

function renderCart() {
    if(!cartItemsList) return;

    // Update Cart Count Badge
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
    if(cartCount) cartCount.textContent = totalItems;

    // Render Items
    if (cartData.length === 0) {
        cartItemsList.innerHTML = '<div class="empty-cart-msg">Your cart is empty</div>';
        if(cartTotalValue) cartTotalValue.textContent = '₹0';
        return;
    }

    let total = 0;
    cartItemsList.innerHTML = cartData.map(item => {
        total += item.price * item.quantity;
        return `
            <div class="cart-item-row">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">₹${item.price}</div>
                </div>
                <div class="cart-item-actions">
                    <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity}, -1)">-</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity}, 1)">+</button>
                </div>
            </div>
        `;
    }).join('');

    if(cartTotalValue) cartTotalValue.textContent = `₹${total}`;
}

function openCart() {
    if(cartSidebar) cartSidebar.classList.add('open');
    if(cartOverlay) cartOverlay.classList.add('show');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
}

function closeCart() {
    if(cartSidebar) cartSidebar.classList.remove('open');
    if(cartOverlay) cartOverlay.classList.remove('show');
    document.body.style.overflow = '';
}
