document.addEventListener('DOMContentLoaded', () => {
    const userJson = localStorage.getItem('boxbite_user');
    
    // Redirect to login if no user is found
    if (!userJson) {
        window.location.href = 'index.html';
        return;
    }

    const user = JSON.parse(userJson);

    // Populate welcome messages
    document.getElementById('welcomeMessage').textContent = `Welcome, ${user.name}!`;
    document.getElementById('roleBadge').textContent = `${user.role} Dashboard`;
    
    const profileLink = document.getElementById('profileLink');
    if(profileLink) {
        profileLink.innerHTML = `<i class="fas fa-user-circle"></i> ${user.name}`;
    }

    // Dynamic Content rendering based on Role
    const dynamicContent = document.getElementById('dynamicContent');

    if (user.role === 'Customer') {
        dynamicContent.innerHTML = `
            <!-- Categories Section -->
            <div class="mb-5">
                <h3 class="mb-4 text-dark fw-bold">Categories</h3>
                <div class="d-flex gap-3 flex-wrap">
                    <button class="btn btn-outline-secondary rounded-pill px-4">All</button>
                    <button class="btn btn-outline-secondary rounded-pill px-4">Veg</button>
                    <button class="btn btn-outline-secondary rounded-pill px-4">Non-Veg</button>
                    <button class="btn btn-outline-secondary rounded-pill px-4">Snacks</button>
                    <button class="btn btn-outline-secondary rounded-pill px-4">Drinks</button>
                </div>
            </div>

            <!-- Featured Food Items -->
            <div>
                <h3 class="mb-4 text-dark fw-bold">Featured Meals</h3>
                <div class="row g-4">
                    <!-- Food Card 1 -->
                    <div class="col-12 col-md-6 col-lg-3">
                        <div class="card food-card h-100">
                            <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60" class="card-img-top" alt="Healthy Salad">
                            <div class="card-body d-flex flex-column">
                                <span class="category-badge mb-2 align-self-start">Veg</span>
                                <h5 class="card-title fw-bold">Healthy Green Salad</h5>
                                <p class="card-text text-muted small flex-grow-1">Fresh organic greens with cherry tomatoes and light dressing.</p>
                                <div class="d-flex justify-content-between align-items-center mt-3">
                                    <span class="fs-5 fw-bold text-primary">₹150</span>
                                    <button class="btn-custom"><i class="fas fa-plus"></i> Add</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Food Card 2 -->
                    <div class="col-12 col-md-6 col-lg-3">
                        <div class="card food-card h-100">
                            <img src="https://images.unsplash.com/photo-1600891964092-4316c288032e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60" class="card-img-top" alt="Grilled Chicken">
                            <div class="card-body d-flex flex-column">
                                <span class="category-badge mb-2 align-self-start">Non-Veg</span>
                                <h5 class="card-title fw-bold">Grilled Chicken Bowl</h5>
                                <p class="card-text text-muted small flex-grow-1">Tender grilled chicken breasts served with quinoa and veggies.</p>
                                <div class="d-flex justify-content-between align-items-center mt-3">
                                    <span class="fs-5 fw-bold text-primary">₹250</span>
                                    <button class="btn-custom"><i class="fas fa-plus"></i> Add</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Food Card 3 -->
                    <div class="col-12 col-md-6 col-lg-3">
                        <div class="card food-card h-100">
                            <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60" class="card-img-top" alt="Pizza">
                            <div class="card-body d-flex flex-column">
                                <span class="category-badge mb-2 align-self-start">Snacks</span>
                                <h5 class="card-title fw-bold">Margherita Pizza</h5>
                                <p class="card-text text-muted small flex-grow-1">Classic cheese and tomato pizza with fresh basil.</p>
                                <div class="d-flex justify-content-between align-items-center mt-3">
                                    <span class="fs-5 fw-bold text-primary">₹200</span>
                                    <button class="btn-custom"><i class="fas fa-plus"></i> Add</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Food Card 4 -->
                    <div class="col-12 col-md-6 col-lg-3">
                        <div class="card food-card h-100">
                            <img src="https://images.unsplash.com/photo-1544145945-f90425340c7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60" class="card-img-top" alt="Smoothie">
                            <div class="card-body d-flex flex-column">
                                <span class="category-badge mb-2 align-self-start">Drinks</span>
                                <h5 class="card-title fw-bold">Berry Blast Smoothie</h5>
                                <p class="card-text text-muted small flex-grow-1">Refreshing mix of strawberries, blueberries, and yogurt.</p>
                                <div class="d-flex justify-content-between align-items-center mt-3">
                                    <span class="fs-5 fw-bold text-primary">₹120</span>
                                    <button class="btn-custom"><i class="fas fa-plus"></i> Add</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else if (user.role === 'Provider') {
        dynamicContent.innerHTML = `
            <div class="text-center my-5 p-5 bg-white rounded shadow-sm border-top border-4" style="border-color: var(--primary-color) !important;">
                <i class="fas fa-store fa-4x mb-3 text-muted"></i>
                <h3 class="fw-bold mb-3">Manage Your Menu</h3>
                <p class="text-muted mb-4">You currently have 0 items on your active menu. Start by adding a new delicious meal!</p>
                <button class="btn btn-auth w-auto px-5 py-3 fs-5" onclick="alert('Mock Add Food Item feature!')">
                    <i class="fas fa-plus-circle me-2"></i> Add Food Item
                </button>
            </div>
        `;
    }

    // Logout Functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('boxbite_user');
            window.location.href = 'index.html';
        });
    }
});
