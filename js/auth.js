document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in, if so, redirect to home.html
    const storedUser = localStorage.getItem('boxbite_user');
    if (storedUser) {
        window.location.href = 'home.html';
    }

    // Toggle logic
    const loginToggle = document.getElementById('loginToggle');
    const registerToggle = document.getElementById('registerToggle');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    loginToggle.addEventListener('click', () => {
        loginToggle.classList.add('active');
        registerToggle.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    });

    registerToggle.addEventListener('click', () => {
        registerToggle.classList.add('active');
        loginToggle.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    });

    // Dummy Authentication Logic
    const formLogin = document.getElementById('formLogin');
    const formRegister = document.getElementById('formRegister');

    formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        // Since it's dummy validation, just assume any email/password works
        const email = document.getElementById('loginEmail').value;
        
        // Extract a mock name from email, default role to Customer
        const mockName = email.split('@')[0];
        const userData = {
            name: mockName.charAt(0).toUpperCase() + mockName.slice(1),
            email: email,
            role: 'Customer' // Assume customer for dummy login unless registered
        };
        
        localStorage.setItem('boxbite_user', JSON.stringify(userData));
        window.location.href = 'home.html';
    });

    formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const role = document.querySelector('input[name="userRole"]:checked').value;

        const userData = {
            name: name,
            email: email,
            role: role
        };

        localStorage.setItem('boxbite_user', JSON.stringify(userData));
        window.location.href = 'home.html';
    });
});
