const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function apiRequest(endpoint, data, method = 'POST') {
    if (!API_BASE_URL) {
        // Simulate success when no API URL is configured (local dev)
        return new Promise((resolve) => {
            const result = {
                message: `Success (simulated ${method} — no API URL configured)`,
                id: data?.id || Math.floor(Math.random() * 1000)
            };

            // Return specific data based on the endpoint
            if (endpoint.includes('/colours')) {
                result.colours = [
                    { id: 1, name: 'Crimson', created_date: '2025-01-15T10:30:00' },
                    { id: 2, name: 'Navy', created_date: '2025-01-16T11:00:00' },
                    { id: 3, name: 'Emerald', created_date: '2025-01-17T09:45:00' },
                ];
                result.count = result.colours.length;
            } else if (endpoint.includes('/products')) {
                result.products = [
                    { id: 1, name: 'Classic Tee', created_date: '2025-01-10T09:00:00' },
                    { id: 2, name: 'Hoodie Deluxe', created_date: '2025-01-12T14:20:00' },
                    { id: 3, name: 'Slim Joggers', created_date: '2025-01-15T11:45:00' },
                ];
                result.count = result.products.length;
            } else if (endpoint.includes('/inventory')) {
                result.inventory = [
                    { id: 1, product: 'Classic Tee', colour: 'Crimson', quantity: 320, updated_date: '2025-02-15T10:00:00' },
                    { id: 2, product: 'Hoodie Deluxe', colour: 'Emerald', quantity: 95, updated_date: '2025-02-18T16:30:00' },
                ];
                result.count = result.inventory.length;
            } else if (endpoint.includes('/customers/stats')) {
                result.stats = [
                    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '1234567890', order_count: 5, total_quantity: 12 },
                    { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '0987654321', order_count: 2, total_quantity: 4 },
                ];
            } else if (endpoint.includes('/customers')) {
                result.customers = [
                    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '1234567890', address: '123 Main St', payment_mode: 'UPI', paid_status: 'Y' },
                    { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '0987654321', address: '456 Oak Ave', payment_mode: 'Cash', paid_status: 'N' },
                ];
            } else if (endpoint.match(/\/customer\/\d+\/orders/)) {
                result.orders = [
                    { id: 1, product_name: 'Classic Tee', colour_name: 'Crimson', size_name: 'L', quantity: 2, created_date: '2025-02-20T10:00:00' },
                    { id: 2, product_name: 'Hoodie Deluxe', colour_name: 'Navy', size_name: 'XL', quantity: 1, created_date: '2025-02-22T14:30:00' },
                ];
            } else if (endpoint.includes('/login') || endpoint.includes('/signup')) {
                result.token = 'simulated-jwt-token-' + Date.now();
                result.user = {
                    id: 1,
                    username: data?.username || 'admin',
                    name: data?.username === 'admin' ? 'Administrator' : 'Manager User',
                    role: data?.role || (data?.username === 'admin' ? 'Admin' : 'Manager')
                };
            } else if (endpoint.includes('/user/password')) {
                result.message = 'Password updated successfully';
            }

            setTimeout(() => resolve(result), 500);
        });
    }

    const token = sessionStorage.getItem('bt_token');
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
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

export const signupUser = (data) =>
    apiRequest('/signup', data, 'POST');

export const updatePassword = (username, password) =>
    apiRequest('/user/password', { username, password }, 'PUT');

// Colours
export const getColours = () =>
    apiRequest('/colours', null, 'GET');

export const createColour = (name, createdBy = 1) =>
    apiRequest('/colour', { name, created_by: createdBy }, 'POST');

export const updateColour = (id, name, updatedBy = 1) =>
    apiRequest(`/colour/${id}`, { id, name, updated_by: updatedBy }, 'PUT');

export const deleteColour = (id) =>
    apiRequest(`/colour/${id}`, null, 'DELETE');

// Products
export const getProducts = () =>
    apiRequest('/products', null, 'GET');

export const createProduct = (productName, createdBy = 1) =>
    apiRequest('/product', { name: productName, created_by: createdBy }, 'POST');

export const updateProduct = (id, name, updatedBy = 1) =>
    apiRequest(`/product/${id}`, { id, name, updated_by: updatedBy }, 'PUT');

export const deleteProduct = (id) =>
    apiRequest(`/product/${id}`, null, 'DELETE');

// Product Sizes
export const getProductSizes = () =>
    apiRequest('/product_sizes', null, 'GET');

// Inventory
export const getInventory = () =>
    apiRequest('/inventory', null, 'GET');

export const createInventory = (productId, colourId, productSizeId, quantity, createdBy = 1) =>
    apiRequest('/inventory', { product_id: productId, colour_id: colourId, product_size_id: productSizeId, quantity, created_by: createdBy }, 'POST');

export const updateInventory = (id, productId, colourId, productSizeId, quantity, updatedBy = 1) =>
    apiRequest(`/inventory/${id}`, { id, product_id: productId, colour_id: colourId, product_size_id: productSizeId, quantity, updated_by: updatedBy }, 'PUT');

export const deleteInventory = (id) =>
    apiRequest(`/inventory/${id}`, null, 'DELETE');

// Customers
export const getCustomers = () =>
    apiRequest('/customers', null, 'GET');

export const createCustomer = (data) =>
    apiRequest('/customer', data, 'POST');

export const updateCustomer = (id, data) =>
    apiRequest(`/customer/${id}`, data, 'PUT');

export const deleteCustomer = (id) =>
    apiRequest(`/customer/${id}`, null, 'DELETE');

// Orders
export const createOrder = (data) =>
    apiRequest('/order', data, 'POST');

export const deleteOrder = (id) =>
    apiRequest(`/order/${id}`, null, 'DELETE');

export const getCustomerStats = () =>
    apiRequest('/customers/stats', null, 'GET');

export const getCustomerOrders = (customerId) =>
    apiRequest(`/customer/${customerId}/orders`, null, 'GET');
