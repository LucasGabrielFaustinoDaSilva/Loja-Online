// Configuração base da API
const API_BASE = 'https://fakestoreapi.com';

// Busca todos os produtos
export async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE}/products`);
        if (!response.ok) throw new Error('Erro ao carregar produtos');
        return await response.json();
    } catch (error) {
        console.error("API Error:", error);
        return [];
    }
}

// Busca produtos por categoria
export async function fetchProductsByCategory(category) {
    const response = await fetch(`${API_BASE}/products/category/${category}`);
    return await response.json();
}

// Busca um produto específico
export async function fetchProduct(id) {
    const response = await fetch(`${API_BASE}/products/${id}`);
    return await response.json();
}