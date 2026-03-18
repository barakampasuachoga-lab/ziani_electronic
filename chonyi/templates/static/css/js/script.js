document.addEventListener('DOMContentLoaded', function() {
    // ========== HAMBURGER MENU & SIDEBAR (LEFT SIDE) ==========
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const sidebar = document.getElementById('sidebar');
    const closeSidebar = document.getElementById('closeSidebar');
    const overlay = document.getElementById('overlay');
    
    // Open sidebar when hamburger clicked
    if (hamburgerMenu) {
        hamburgerMenu.addEventListener('click', function() {
            sidebar.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    // Close sidebar function
    function closeSidebarFn() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    // Close sidebar when close button or overlay clicked
    if (closeSidebar) {
        closeSidebar.addEventListener('click', closeSidebarFn);
    }
    
    if (overlay) {
        overlay.addEventListener('click', closeSidebarFn);
    }
    
    // ========== AUTH TABS ==========
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabBtns.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and panes
            tabBtns.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            // Add active class to current button and pane
            this.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
    
    // ========== SWITCH BETWEEN LOGIN/REGISTER ==========
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    
    if (switchToRegister) {
        switchToRegister.addEventListener('click', function(e) {
            e.preventDefault();
            // Remove active from all buttons and panes
            tabBtns.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            // Activate register tab
            document.querySelector('[data-tab="register"]').classList.add('active');
            document.getElementById('register-tab').classList.add('active');
            
            // Close sidebar on mobile after switching
            if (window.innerWidth <= 768) {
                closeSidebarFn();
            }
        });
    }
    
    if (switchToLogin) {
        switchToLogin.addEventListener('click', function(e) {
            e.preventDefault();
            // Remove active from all buttons and panes
            tabBtns.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            // Activate login tab
            document.querySelector('[data-tab="login"]').classList.add('active');
            document.getElementById('login-tab').classList.add('active');
            
            // Close sidebar on mobile after switching
            if (window.innerWidth <= 768) {
                closeSidebarFn();
            }
        });
    }
    
    // ========== PHONE NUMBER FORMATTING ==========
    const phoneInputs = document.querySelectorAll('input[name="phone_number"], #id_phone_number');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            // Remove non-digit characters except leading plus
            let value = this.value.replace(/[^\d+]/g, '');
            
            // Format Kenyan phone numbers
            if (value.startsWith('07')) {
                value = '254' + value.substring(1);
            } else if (value.startsWith('01')) {
                value = '254' + value.substring(1);
            } else if (value.startsWith('7')) {
                value = '254' + value;
            } else if (value.startsWith('1')) {
                value = '254' + value;
            }
            
            this.value = value;
        });
    });
    
    // ========== AUTO-CLOSE MESSAGES ==========
    const messages = document.querySelectorAll('.message');
    messages.forEach((message, index) => {
        setTimeout(() => {
            message.style.opacity = '0';
            message.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (message.parentNode) {
                    message.remove();
                }
            }, 300);
        }, 5000 + (index * 1000));
    });
    
    // ========== ADD TO CART ANIMATION ==========
    const addToCartButtons = document.querySelectorAll('.btn-add-to-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const originalText = this.innerHTML;
            const originalBg = this.style.background;
            
            this.innerHTML = '<i class="fas fa-check"></i> Added!';
            this.style.background = 'var(--success-color)';
            
            setTimeout(() => {
                this.innerHTML = originalText;
                this.style.background = originalBg;
            }, 1500);
        });
    });
    
    // ========== QUANTITY CONTROLS ==========
    const decreaseButtons = document.querySelectorAll('.qty-btn.decrease');
    const increaseButtons = document.querySelectorAll('.qty-btn.increase');
    
    decreaseButtons.forEach(button => {
        button.addEventListener('click', function() {
            const quantityElement = this.nextElementSibling;
            let quantity = parseInt(quantityElement.textContent);
            if (quantity > 1) {
                quantityElement.textContent = quantity - 1;
            }
        });
    });
    
    increaseButtons.forEach(button => {
        button.addEventListener('click', function() {
            const quantityElement = this.previousElementSibling;
            let quantity = parseInt(quantityElement.textContent);
            quantityElement.textContent = quantity + 1;
        });
    });
    
    // ========== CLICK PRICE TO ADD TO CART ==========
    document.querySelectorAll('.clickable-price').forEach(element => {
        element.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            addToCart(productId, this);
        });
    });
    
    // BUTTON ALSO WORKS
    document.querySelectorAll('.btn-add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            addToCart(productId, this);
        });
    });
    
    function addToCart(productId, element) {
        const originalText = element.innerHTML;
        element.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        element.style.pointerEvents = 'none';
        
        fetch(`/add-to-cart/${productId}/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken'),
                'Accept': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                updateCartCount(data.cart_count);
                showNotification(data.message, 'success');
                element.innerHTML = originalText;
                element.style.pointerEvents = 'auto';
            } else {
                showNotification(data.message || 'Failed to add to cart', 'error');
                element.innerHTML = originalText;
                element.style.pointerEvents = 'auto';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('An error occurred', 'error');
            element.innerHTML = originalText;
            element.style.pointerEvents = 'auto';
        });
    }
    
    function updateCartCount(count) {
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = count;
            if (count > 0) cartCountElement.style.display = 'inline-block';
            else cartCountElement.style.display = 'none';
        }
    }
    
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `<i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}-circle"></i> ${message}`;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    // ========== CART QUANTITY CONTROLS ==========
    document.querySelectorAll('.qty-btn').forEach(button => {
        button.addEventListener('click', function() {
            const cartItem = this.closest('.cart-item');
            const productId = cartItem.getAttribute('data-product-id');
            const action = this.getAttribute('data-action');
            updateCartItem(productId, action);
        });
    });
    
    // Remove item
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const cartItem = this.closest('.cart-item');
            const productId = cartItem.getAttribute('data-product-id');
            if (confirm('Remove this item from your cart?')) {
                updateCartItem(productId, 'remove');
            }
        });
    });
    
    function updateCartItem(productId, action) {
        fetch('/update-cart/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify({product_id: productId, action: action})
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) location.reload();
            else alert(data.message || 'Error updating cart');
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        });
    }
    
    // ========== FORM VALIDATION ==========
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            const phoneInput = document.getElementById('id_phone_number');
            if (!phoneInput.value.trim()) {
                e.preventDefault();
                alert('Please enter your phone number for M-Pesa payment');
                phoneInput.focus();
                return;
            }
            
            if (!confirm('You will receive an M-Pesa prompt on your phone to complete this payment. Continue?')) {
                e.preventDefault();
            }
        });
    }
    
    // ========== HELPER FUNCTIONS ==========
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
    
    // ========== WINDOW RESIZE HANDLER ==========
    window.addEventListener('resize', function() {
        // Close sidebar if window width increases beyond mobile
        if (window.innerWidth > 768 && sidebar.classList.contains('active')) {
            closeSidebarFn();
        }
    });
});