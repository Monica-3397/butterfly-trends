const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function apiRequest(endpoint, data, method = 'POST') {
    if (!API_BASE_URL) {
        // Simulate success when no API URL is configured (local dev)
        return new Promise((resolve) =>
            setTimeout(() => resolve({
                message: 'Success (simulated — no API URL configured)',
                id: Math.floor(Math.random() * 1000),
                colours: [
                    { id: 1, name: 'Red', created_date: '2025-01-15T10:30:00' },
                    { id: 2, name: 'Blue', created_date: '2025-01-16T11:00:00' },
                    { id: 3, name: 'Green', created_date: '2025-01-17T09:45:00' },
                ],
                count: 3,
                // Simulated login response
                user_id: 1,
                username: data?.username || 'admin',
                name: data?.username === 'admin' ? 'Administrator' : 'Manager User',
                role: data?.username === 'admin' ? 'admin' : 'manager'
            }), 800)
        );
    }

    const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
    };

    if (method !== 'GET' && data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || result.message || `Request failed with status ${response.status}`);
    }

    return result;
}

// Auth
export const loginUser = (username, password) =>
    apiRequest('/login', { username, password }, 'POST');

// Colours
export const getColours = () =>
    apiRequest('/colours', null, 'GET');

export const createColour = (name, createdBy = 1) =>
    apiRequest('/colour', { name, created_by: createdBy }, 'POST');

// Products
export const getProducts = () =>
    apiRequest('/products', null, 'GET');

export const createProduct = (productName, createdBy = 1) =>
    apiRequest('/product', { name: productName, created_by: createdBy }, 'POST');

// Inventory
export const getInventory = () =>
    apiRequest('/inventory', null, 'GET');

export const createInventory = (productId, colourId, quantity, createdBy = 1) =>
    apiRequest('/inventory', { product_id: productId, colour_id: colourId, quantity, created_by: createdBy }, 'POST');

// Orders
export const createOrder = (productId, quantity, customMessage = '', createdBy = 1) =>
    apiRequest('/order', { product_id: productId, quantity, custom_message: customMessage, created_by: createdBy }, 'POST');
