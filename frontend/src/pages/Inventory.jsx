import { useState } from 'react';
import { createInventory } from '../services/api';
import { useToast } from '../components/Toast';

export default function Inventory() {
    const [productId, setProductId] = useState('');
    const [colourId, setColourId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const pid = parseInt(productId, 10);
        const cid = parseInt(colourId, 10);
        const qty = parseInt(quantity, 10);

        if (isNaN(pid) || isNaN(cid) || isNaN(qty)) {
            addToast('All fields are required and must be valid numbers', 'error');
            return;
        }

        setLoading(true);
        try {
            const result = await createInventory(pid, cid, qty);
            addToast(result.message || 'Inventory record created!', 'success');
            setProductId('');
            setColourId('');
            setQuantity('');
        } catch (err) {
            addToast(err.message || 'Failed to create inventory record', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-page">
            <div className="page-header">
                <h1>Inventory</h1>
                <p>Add a new inventory record.</p>
            </div>

            <div className="form-card">
                <h2>New Inventory Record</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="inv-product-id">Product ID</label>
                        <input
                            id="inv-product-id"
                            type="number"
                            placeholder="Enter product ID"
                            value={productId}
                            onChange={(e) => setProductId(e.target.value)}
                            min="1"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="inv-colour-id">Colour ID</label>
                        <input
                            id="inv-colour-id"
                            type="number"
                            placeholder="Enter colour ID"
                            value={colourId}
                            onChange={(e) => setColourId(e.target.value)}
                            min="1"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="inv-quantity">Quantity</label>
                        <input
                            id="inv-quantity"
                            type="number"
                            placeholder="Enter quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            min="1"
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Add Inventory'}
                    </button>
                </form>
            </div>
        </div>
    );
}
