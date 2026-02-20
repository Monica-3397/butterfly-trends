import { useState } from 'react';
import { createOrder } from '../services/api';
import { useToast } from '../components/Toast';

export default function Orders() {
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [customMessage, setCustomMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const pid = parseInt(productId, 10);
        const qty = parseInt(quantity, 10);

        if (isNaN(pid)) {
            addToast('Product ID must be a valid number', 'error');
            return;
        }
        if (isNaN(qty) || qty <= 0) {
            addToast('Quantity must be a number greater than 0', 'error');
            return;
        }
        if (customMessage.length > 150) {
            addToast('Custom message must be 150 characters or fewer', 'error');
            return;
        }

        setLoading(true);
        try {
            const result = await createOrder(pid, qty, customMessage.trim());
            addToast(result.message || 'Order created successfully!', 'success');
            setProductId('');
            setQuantity('');
            setCustomMessage('');
        } catch (err) {
            addToast(err.message || 'Failed to create order', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-page">
            <div className="page-header">
                <h1>Orders</h1>
                <p>Place a new order.</p>
            </div>

            <div className="form-card">
                <h2>New Order</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="order-product-id">Product ID</label>
                        <input
                            id="order-product-id"
                            type="number"
                            placeholder="Enter product ID"
                            value={productId}
                            onChange={(e) => setProductId(e.target.value)}
                            min="1"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="order-quantity">Quantity</label>
                        <input
                            id="order-quantity"
                            type="number"
                            placeholder="Enter quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            min="1"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="order-message">Custom Message <span style={{ fontWeight: 400, opacity: 0.6 }}>(optional)</span></label>
                        <textarea
                            id="order-message"
                            placeholder="Add a note for this order..."
                            value={customMessage}
                            onChange={(e) => setCustomMessage(e.target.value)}
                            maxLength={150}
                            rows={3}
                        />
                        <div className="char-count">{customMessage.length}/150</div>
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Place Order'}
                    </button>
                </form>
            </div>
        </div>
    );
}
