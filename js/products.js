import { fetchProducts, fetchProductsByCategory } from './api.js';
import { updateCartCount } from './cart.js';

let allProducts = [];

// Renderiza os produtos na tela
function renderProducts(products) {
    const container = document.getElementById('products-container');
    
    if (products.length === 0) {
        container.innerHTML = '<p class="error">Nenhum produto encontrado.</p>';
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-img-container">
                <img src="${product.image}" alt="${product.title}" class="product-img">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
            </div>
            <button class="add-to-cart" data-id="${product.id}">Adicionar ao Carrinho</button>
        </div>
    `).join('');
    
    // Adiciona eventos aos botões
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', addToCart);
    });
}

// Filtra e ordena os produtos
function filterAndSortProducts() {
    const category = document.getElementById('category-filter').value;
    const sortBy = document.getElementById('sort-by').value;
    
    let filteredProducts = [...allProducts];
    
    // Filtro por categoria
    if (category !== 'all') {
        filteredProducts = allProducts.filter(product => product.category === category);
    }
    
    // Ordenação
    switch (sortBy) {
        case 'price-asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name-asc':
            filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
            break;
    }
    
    renderProducts(filteredProducts);
}

// Adiciona produto ao carrinho
function addToCart(e) {
    const productId = parseInt(e.target.getAttribute('data-id'));
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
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
        e.target.textContent = 'Adicionar ao Carrinho';
    }, 1000);
}

// Inicialização
document.addEventListener('DOMContentLoaded', async () => {
    try {
        allProducts = await fetchProducts();
        renderProducts(allProducts);
        
        // Configura eventos
        document.getElementById('category-filter').addEventListener('change', filterAndSortProducts);
        document.getElementById('sort-by').addEventListener('change', filterAndSortProducts);
        
        updateCartCount();
    } catch (error) {
        document.getElementById('products-container').innerHTML = 
            '<p class="error">Não foi possível carregar os produtos. Tente recarregar a página.</p>';
    }
});