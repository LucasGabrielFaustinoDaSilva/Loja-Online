import { fetchProducts } from './api.js';
import { updateCartCount } from './cart.js';

// Renderiza produtos em destaque
async function renderFeaturedProducts() {
    const container = document.getElementById('featured-products');
    
    try {
        const products = await fetchProducts();
        const featured = products.slice(0, 4); // Pega os 4 primeiros como destaque
        
        container.innerHTML = featured.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.title}" class="product-img">
                <div class="product-info">
                    <h3 class="product-title" title="${product.title}">${product.title}</h3>
                    <p class="product-price">$${product.price}</p>
                </div>
                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        `).join('');
        
        // Adiciona eventos aos botões
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', addToCart);
        });
        
    } catch (error) {
        container.innerHTML = '<p class="error">Falha ao carregar produtos. Tente recarregar a página.</p>';
    }
}

// Adiciona produto ao carrinho
function addToCart(e) {
    const productId = e.target.getAttribute('data-id');
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const existing = cart.find(item => item.id == productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Feedback visual
    e.target.textContent = 'Adicionado!';
    setTimeout(() => {
        e.target.textContent = 'Add to Cart';
    }, 1000);
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderFeaturedProducts();
    updateCartCount();
});