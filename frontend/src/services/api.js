const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function apiRequest(endpoint, data) {
    if (!API_BASE_URL) {
        // Simulate success when no API URL is configured (local dev)
        return new Promise((resolve) =>
            setTimeout(() => resolve({ message: 'Success (simulated — no API URL configured)', id: Math.floor(Math.random() * 1000) }), 800)
        );
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || `Request failed with status ${response.status}`);
    }

    return result;
}

export const createProduct = (productName, createdBy = 1) =>
    apiRequest('/product', { product_name: productName, created_by: createdBy });

export const createColour = (name, createdBy = 1) =>
    apiRequest('/colour', { name, created_by: createdBy });

export const createInventory = (productId, colourId, quantity, createdBy = 1) =>
    apiRequest('/inventory', { product_id: productId, colour_id: colourId, quantity, created_by: createdBy });

export const createOrder = (productId, quantity, customMessage = '', createdBy = 1) =>
    apiRequest('/order', { product_id: productId, quantity, custom_message: customMessage, created_by: createdBy });
