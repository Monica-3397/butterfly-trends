import { useState } from 'react';
import { createProduct } from '../services/api';
import { useToast } from '../components/Toast';

export default function Products() {
    const [productName, setProductName] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!productName.trim()) {
            addToast('Product name is required', 'error');
            return;
        }

        setLoading(true);
        try {
            const result = await createProduct(productName.trim());
            addToast(result.message || 'Product created successfully!', 'success');
            setProductName('');
        } catch (err) {
            addToast(err.message || 'Failed to create product', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-page">
            <div className="page-header">
                <h1>Products</h1>
                <p>Add a new product to the catalogue.</p>
            </div>

            <div className="form-card">
                <h2>New Product</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="product-name">Product Name</label>
                        <input
                            id="product-name"
                            type="text"
                            placeholder="Enter product name"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Create Product'}
                    </button>
                </form>
            </div>
        </div>
    );
}
