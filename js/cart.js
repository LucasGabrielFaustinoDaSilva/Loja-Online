import { fetchProduct } from './api.js';

// Atualiza o contador do carrinho no header
export function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    document.querySelectorAll('#cart-count').forEach(el => {
        el.textContent = totalItems;
    });
}

// Renderiza os itens do carrinho
async function renderCartItems() {
    const container = document.getElementById('cart-items');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <p>Seu carrinho está vazio</p>
                <a href="products.html" class="btn btn-primary">Ver Produtos</a>
            </div>
        `;
        document.querySelector('.checkout-btn').style.display = 'none';
        updateSummary(0);
        return;
    }
    
    container.innerHTML = '<div class="loading">Carregando itens...</div>';
    
    try {
        // Busca detalhes de cada produto
        const itemsWithDetails = await Promise.all(
            cart.map(async item => {
                const product = await fetchProduct(item.id);
                return { ...item, ...product };
            })
        );
        
        container.innerHTML = itemsWithDetails.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                <div class="cart-item-details">
                    <h3 class="cart-item-title">${item.title}</h3>
                    <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn" data-action="decrease">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" data-action="increase">+</button>
                    </div>
                    <button class="remove-btn">Remover</button>
                </div>
                <div class="cart-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `).join('');
        
        // Calcula subtotal
        const subtotal = itemsWithDetails.reduce(
            (sum, item) => sum + (item.price * item.quantity), 0
        );
        
        updateSummary(subtotal);
        
        // Adiciona eventos
        document.querySelectorAll('.quantity-btn').forEach(btn => {
            btn.addEventListener('click', updateItemQuantity);
        });
        
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', removeItem);
        });
        
    } catch (error) {
        container.innerHTML = '<p class="error">Erro ao carregar o carrinho</p>';
    }
}

// Atualiza a quantidade de um item
function updateItemQuantity(e) {
    const action = e.target.getAttribute('data-action');
    const itemElement = e.target.closest('.cart-item');
    const itemId = parseInt(itemElement.getAttribute('data-id'));
    
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex !== -1) {
        if (action === 'increase') {
            cart[itemIndex].quantity += 1;
        } else if (action === 'decrease' && cart[itemIndex].quantity > 1) {
            cart[itemIndex].quantity -= 1;
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCartItems();
        updateCartCount();
    }
}

// Remove um item do carrinho
function removeItem(e) {
    const itemElement = e.target.closest('.cart-item');
    const itemId = parseInt(itemElement.getAttribute('data-id'));
    
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== itemId);
    
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCartItems();
    updateCartCount();
}

// Atualiza o resumo do pedido
function updateSummary(subtotal) {
    const shipping = subtotal > 100 ? 0 : 10; // Frete grátis acima de $100
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
    
    // Mostra/oculta o botão de finalizar
    document.querySelector('.checkout-btn').style.display = subtotal > 0 ? 'block' : 'none';
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderCartItems();
    updateCartCount();
});