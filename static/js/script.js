document.addEventListener('DOMContentLoaded', function() {
    // Hamburger Menu & Sidebar
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const sidebar = document.getElementById('sidebar');
    const closeSidebar = document.getElementById('closeSidebar');
    const overlay = document.getElementById('overlay');
    
    if (hamburgerMenu) {
        hamburgerMenu.addEventListener('click', function() {
            sidebar.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    function closeSidebarFn() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    if (closeSidebar) {
        closeSidebar.addEventListener('click', closeSidebarFn);
    }
    
    if (overlay) {
        overlay.addEventListener('click', closeSidebarFn);
    }
    
    // Auth Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabBtns.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            tabBtns.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            this.classList.add('active');
            document.getElementById(${tabId}-tab).classList.add('active');
        });
    });
    
    // Switch between login/register
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    
    if (switchToRegister) {
        switchToRegister.addEventListener('click', function(e) {
            e.preventDefault();
            tabBtns.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.querySelector('[data-tab="register"]').classList.add('active');
            document.getElementById('register-tab').classList.add('active');
            if (window.innerWidth <= 768) closeSidebarFn();
        });
    }
    
    if (switchToLogin) {
        switchToLogin.addEventListener('click', function(e) {
            e.preventDefault();
            tabBtns.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.querySelector('[data-tab="login"]').classList.add('active');
            document.getElementById('login-tab').classList.add('active');
            if (window.innerWidth <= 768) closeSidebarFn();
        });
    }
    
    // Add to cart functionality (SIMULATED - no backend required for demo)
    document.querySelectorAll('.btn-add-to-cart, .current-price').forEach(element => {
        element.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Update cart count
            const cartCountElement = document.querySelector('.cart-count');
            if (cartCountElement) {
                let count = parseInt(cartCountElement.textContent) || 0;
                cartCountElement.textContent = count + 1;
                cartCountElement.style.display = 'inline-block';
            }
            
            // Show notification
            showNotification('✅ Product added to cart!', 'success');
            
            // Animation
            const originalBg = this.style.background;
            this.innerHTML = '<i class="fas fa-check"></i> Added!';
            this.style.background = 'var(--success-color)';
            
            setTimeout(() => {
                this.innerHTML = this.classList.contains('btn-add-to-cart') ? 
                    '<i class="fas fa-cart-plus"></i> Add to Cart' : 
                    this.textContent;
                this.style.background = originalBg;
            }, 1500);
        });
    });
    
    // Quantity controls (SIMULATED)
    document.querySelectorAll('.qty-btn').forEach(button => {
        button.addEventListener('click', function() {
            const quantityElement = this.closest('.quantity-controls').querySelector('.quantity');
            let quantity = parseInt(quantityElement.textContent);
            
            if (this.classList.contains('decrease')) {
                quantity = Math.max(1, quantity - 1);
            } else if (this.classList.contains('increase')) {
                quantity = quantity + 1;
            }
            
            quantityElement.textContent = quantity;
            
            // Update total price (simulated)
            const itemTotalElement = this.closest('.cart-item').querySelector('.total-price');
            if (itemTotalElement) {
                const price = parseFloat(itemTotalElement.textContent.replace('KES ', '')) / quantity * (quantity + (this.classList.contains('increase') ? 1 : -1));
                itemTotalElement.textContent = 'KES ' + price.toFixed(2);
            }
        });
    });
    
    // Remove item (SIMULATED)
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const cartItem = this.closest('.cart-item');
            if (cartItem) {
                cartItem.remove();
                
                // Update cart count
                const cartCountElement = document.querySelector('.cart-count');
                if (cartCountElement) {
                    let count = parseInt(cartCountElement.textContent) || 0;
                    if (count > 0) {
                        cartCountElement.textContent = count - 1;
                        if (count - 1 === 0) {
                            cartCountElement.style.display = 'none';
                            // Show empty cart message
                            if (document.querySelectorAll('.cart-item').length === 0) {
                                document.querySelector('.cart-items-container').innerHTML = 
                                    <div class="empty-cart">
                                        <i class="fas fa-shopping-cart"></i>
                                        <h2>Your cart is empty</h2>
                                        <p>Add some products to your cart to see them here</p>
                                        <a href="/products/" class="btn btn-primary">
                                            <i class="fas fa-shopping-bag"></i> Continue Shopping
                                        </a>
                                    </div>
                                ;
                            }
                        }
                    }
                }
                
                showNotification('❌ Item removed from cart', 'error');
            }
        });
    });
    
    // Checkout form validation
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            const phoneInput = document.getElementById('id_phone_number');
            const phoneValue = phoneInput.value.trim();
            
            if (!phoneValue) {
                e.preventDefault();
                alert('Please enter your phone number for M-Pesa payment');
                phoneInput.focus();
                return;
            }
            
            // Basic Kenyan phone validation
            if (!/^2547\d{8}$/.test(phoneValue.replace(/\s|-/g, ''))) {
                e.preventDefault();
                alert('Please enter a valid Kenyan phone number starting with 2547');
                phoneInput.focus();
                return;
            }
            
            // Show confirmation
            if (!confirm('You will receive an M-Pesa prompt on your phone to complete this payment. Continue?')) {
                e.preventDefault();
            }
        });
    }
    
    // Notification system
    window.showNotification = function(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = 
otification ;
        notification.innerHTML = <i class="fas fa--circle"></i> ;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) document.body.removeChild(notification);
            }, 300);
        }, 3000);
    };
    
    // Auto-close messages
    document.querySelectorAll('.message').forEach((msg, i) => {
        setTimeout(() => {
            msg.style.opacity = '0';
            msg.style.transform = 'translateX(100%)';
            setTimeout(() => msg.remove(), 300);
        }, 5000 + (i * 1000));
    });
});
