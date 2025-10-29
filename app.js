document.addEventListener('DOMContentLoaded', () => {

    // --- VARIABLES GLOBALES Y SELECTORES ---
    let cart = [];
    const cartCounter = document.getElementById('cart-counter');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalElement = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');

    // --- FUNCIÓN PRINCIPAL DE INICIALIZACIÓN ---
    async function initializeApp() {
        try {
            const response = await fetch('api.json');
            if (!response.ok) {
                throw new Error('No se pudo cargar la API.');
            }
            const data = await response.json();

            renderProducts(data.products);
            renderTestimonials(data.testimonials);

            setupEventListeners();
            setupBackgroundEffect();

        } catch (error) {
            console.error("Error al inicializar la aplicación:", error);
        }
    }

    // --- FUNCIONES DE RENDERIZADO ---
    function renderProducts(products) {
        const featuredContainer = document.getElementById('featured-product-container');
        const inventoryBody = document.getElementById('inventory-table-body');

        featuredContainer.innerHTML = '';
        inventoryBody.innerHTML = '';

        products.forEach(product => {
            if (product.category === 'destacado') {
                const featuresHTML = product.features.map(feature => `<li>✅ ${feature}</li>`).join('');
                featuredContainer.innerHTML = `
                    <div class="card shadow-sm">
                        <div class="row g-0">
                            <div class="col-md-5">
                                <img src="${product.image}" class="img-fluid rounded-start" alt="${product.name}">
                            </div>
                            <div class="col-md-7">
                                <div class="card-body">
                                    <h3 class="card-title h4">${product.name}</h3>
                                    <p class="card-text mb-2">${product.description}</p>
                                    <p class="card-text fs-5 fw-semibold text-success">${toMXN(product.price)}</p>
                                    <button class="btn btn-primary btn-sm add-to-cart-btn" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
                                        <i class="fas fa-cart-plus me-2"></i>Añadir al Carrito
                                    </button>
                                    <hr class="my-4" />
                                    <h4 class="h5">Características:</h4>
                                    <ul class="list-unstyled mb-0">${featuresHTML}</ul>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            } else if (product.category === 'accesorio') {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${product.name}</td>
                    <td>${toMXN(product.price)}</td>
                    <td>${product.stock}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-light add-to-cart-btn" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </td>
                `;
                inventoryBody.appendChild(row);
            }
        });
    }

    function renderTestimonials(testimonials) {
        const testimonialsContainer = document.getElementById('testimonials-inner');
        if (!testimonialsContainer) return;

        let testimonialsHTML = '';
        testimonials.forEach((testimonial, index) => {
            const activeClass = index === 0 ? 'active' : '';
            testimonialsHTML += `
                <div class="carousel-item ${activeClass}">
                    <figure class="blockquote">
                        <p>"${testimonial.quote}"</p>
                        <figcaption class="blockquote-footer">
                            ${testimonial.author} <cite title="Source Title">(${testimonial.source})</cite>
                        </figcaption>
                    </figure>
                </div>
            `;
        });
        testimonialsContainer.innerHTML = testimonialsHTML;
    }

    // --- LÓGICA DEL CARRITO DE COMPRAS ---
    function addToCart(id, name, price) {
        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ id, name, price: parseFloat(price), quantity: 1 });
        }
        renderCart();
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        renderCart();
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-center text-muted">Tu carrito está vacío.</p>';
        } else {
            cart.forEach(item => {
                const itemElement = document.createElement('div');
                itemElement.classList.add('cart-item');
                itemElement.innerHTML = `
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${item.quantity} x ${toMXN(item.price)}</div>
                    </div>
                    <div class="cart-item-actions">
                        <strong>${toMXN(item.quantity * item.price)}</strong>
                        <button class="btn btn-sm btn-outline-danger remove-from-cart-btn" data-id="${item.id}">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemElement);
            });
        }
        updateCartTotal();
        updateCartCounter();
    }

    function updateCartTotal() {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalElement.textContent = toMXN(total);
    }

    function updateCartCounter() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCounter.textContent = totalItems;
    }

    function handleCheckout() {
        if (cart.length === 0) {
            alert('Tu carrito está vacío. ¡Añade algunos productos!');
            return;
        }
        const modalInstance = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
        modalInstance.hide();
        alert('¡Gracias por tu compra! Tu pedido ficticio ha sido procesado con éxito.');
        cart = [];
        renderCart();
    }

    // --- CONFIGURACIÓN DE EVENT LISTENERS ---
    function setupEventListeners() {
        // Se usa delegación de eventos en el 'body' para que los botones funcionen
        // incluso si son creados dinámicamente.
        document.body.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-btn')) {
                const button = e.target.closest('.add-to-cart-btn');
                const { id, name, price } = button.dataset;
                addToCart(id, name, price);
            }
            if (e.target.closest('.remove-from-cart-btn')) {
                const button = e.target.closest('.remove-from-cart-btn');
                const { id } = button.dataset;
                removeFromCart(id);
            }
        });

        checkoutBtn.addEventListener('click', handleCheckout);
    }

    function setupBackgroundEffect() {
        const body = document.body;
        const originalBgColor = getComputedStyle(body).getPropertyValue('background-color');

        document.addEventListener('mousemove', (e) => {
            if (e.target === document.body) {
                const posX = e.clientX;
                const posY = e.clientY;
                body.style.background = `radial-gradient(circle at ${posX}px ${posY}px, var(--color-azul-neon), ${originalBgColor} 400px)`;
            } else {
                body.style.background = originalBgColor;
            }
        });
        document.addEventListener('mouseleave', () => {
            body.style.background = originalBgColor;
        });
    }

    // --- UTILIDADES ---
    function toMXN(num) {
        return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
    }

    // --- INICIAR LA APLICACIÓN ---
    initializeApp();
});