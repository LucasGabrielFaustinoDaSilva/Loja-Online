import { fetchProduct } from './api.js';
import { updateCartCount } from './cart.js';

// Renderiza o resumo do pedido
async function renderOrderSummary() {
    const container = document.getElementById('summary-items');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    container.innerHTML = '<div class="loading">Carregando...</div>';
    
    try {
        // Busca detalhes dos produtos
        const itemsWithDetails = await Promise.all(
            cart.map(async item => {
                const product = await fetchProduct(item.id);
                return { ...item, ...product };
            })
        );
        
        container.innerHTML = itemsWithDetails.map(item => `
            <div class="summary-item">
                <span class="summary-item-name">${item.title} x${item.quantity}</span>
                <span class="summary-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');
        
        // Calcula totais
        const subtotal = itemsWithDetails.reduce(
            (sum, item) => sum + (item.price * item.quantity), 0
        );
        const shipping = subtotal > 100 ? 0 : 10;
        const total = subtotal + shipping;
        
        document.getElementById('summary-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('summary-shipping').textContent = `$${shipping.toFixed(2)}`;
        document.getElementById('summary-total').textContent = `$${total.toFixed(2)}`;
        
    } catch (error) {
        container.innerHTML = '<p class="error">Erro ao carregar resumo</p>';
    }
}

// Formata o CEP
function formatCEP(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 5) {
        value = value.substring(0, 5) + '-' + value.substring(5, 8);
    }
    input.value = value;
}

// Formata o número do cartão
function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, '');
    value = value.substring(0, 16);
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    input.value = value.trim();
}

// Formata a validade do cartão
function formatCardExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
}

// Formata o CVV
function formatCVV(input) {
    input.value = input.value.replace(/\D/g, '').substring(0, 4);
}

// Alterna os campos de pagamento
function togglePaymentFields() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    const creditCardFields = document.getElementById('credit-card-fields');
    
    if (paymentMethod === 'credit-card') {
        creditCardFields.style.display = 'block';
        // Torna os campos obrigatórios
        document.getElementById('card-number').required = true;
        document.getElementById('card-name').required = true;
        document.getElementById('card-expiry').required = true;
        document.getElementById('card-cvv').required = true;
    } else {
        creditCardFields.style.display = 'none';
        // Remove a obrigatoriedade
        document.getElementById('card-number').required = false;
        document.getElementById('card-name').required = false;
        document.getElementById('card-expiry').required = false;
        document.getElementById('card-cvv').required = false;
    }
}

// Processa o formulário de checkout
function handleCheckout(e) {
    e.preventDefault();
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    
    // Simulação de processamento
    alert('Pedido realizado com sucesso! Obrigado por sua compra.');
    
    // Limpa o carrinho
    localStorage.removeItem('cart');
    updateCartCount();
    
    // Redireciona para a home
    window.location.href = 'index.html';
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderOrderSummary();
    updateCartCount();
    
    // Configura eventos
    document.getElementById('cep').addEventListener('input', function() {
        formatCEP(this);
    });
    
    document.getElementById('card-number').addEventListener('input', function() {
        formatCardNumber(this);
    });
    
    document.getElementById('card-expiry').addEventListener('input', function() {
        formatCardExpiry(this);
    });
    
    document.getElementById('card-cvv').addEventListener('input', function() {
        formatCVV(this);
    });
    
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', togglePaymentFields);
    });
    
    document.getElementById('checkout-form').addEventListener('submit', handleCheckout);
    
    // Mostra os campos corretos inicialmente
    togglePaymentFields();
});