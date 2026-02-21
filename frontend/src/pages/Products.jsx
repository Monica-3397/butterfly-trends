import { useState } from 'react';
import { createProduct } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiBox } from 'react-icons/fi';

const INITIAL_PRODUCTS = [
    { id: 1, name: 'Classic Tee', created: '10 Jan 2026' },
    { id: 2, name: 'Hoodie Deluxe', created: '12 Jan 2026' },
    { id: 3, name: 'Slim Joggers', created: '15 Jan 2026' },
    { id: 4, name: 'Varsity Jacket', created: '20 Jan 2026' },
    { id: 5, name: 'Polo Shirt', created: '25 Jan 2026' },
    { id: 6, name: 'Cargo Shorts', created: '01 Feb 2026' },
    { id: 7, name: 'Trench Coat', created: '05 Feb 2026' },
    { id: 8, name: 'Silk Blouse', created: '10 Feb 2026' },
];

export default function Products() {
    const [products, setProducts] = useState(INITIAL_PRODUCTS);
    const [showModal, setShowModal] = useState(false);
    const [productName, setProductName] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!productName.trim()) {
            addToast('Product name is required', 'error');
            return;
        }
        setLoading(true);
        try {
            await createProduct(productName.trim());
            const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            setProducts((prev) => [
                { id: prev.length + 1, name: productName.trim(), created: today },
                ...prev,
            ]);
            addToast('Product created successfully!', 'success');
            setProductName('');
            setShowModal(false);
        } catch {
            // simulate success even if API fails (demo mode)
            const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            setProducts((prev) => [
                { id: prev.length + 1, name: productName.trim(), created: today },
                ...prev,
            ]);
            addToast('Product created (demo mode)!', 'success');
            setProductName('');
            setShowModal(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {/* Page Header */}
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Products</h1>
                    <p>Manage your product catalogue.</p>
                </div>
                <button className="btn btn-add" onClick={() => setShowModal(true)}>
                    <FiPlus size={18} />
                    Add
                </button>
            </div>

            {/* Products Table */}
            {products.length === 0 ? (
                <div className="table-wrapper">
                    <div className="empty-state">
                        <div className="empty-state-icon"><FiBox /></div>
                        <h3>No products yet</h3>
                        <p>Click &quot;+ Add&quot; to create your first product.</p>
                    </div>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Product Name</th>
                                <th>Date Added</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((p, i) => (
                                <tr key={p.id}>
                                    <td className="cell-id">{String(i + 1).padStart(2, '0')}</td>
                                    <td className="cell-name">{p.name}</td>
                                    <td className="cell-date">{p.created}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>New Product</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label htmlFor="product-name">Product Name</label>
                                <input
                                    id="product-name"
                                    type="text"
                                    placeholder="e.g. Summer Linen Shirt"
                                    value={productName}
                                    onChange={(e) => setProductName(e.target.value)}
                                    maxLength={100}
                                    required
                                    autoFocus
                                />
                            </div>
                            <button type="submit" className="btn btn-create" disabled={loading}>
                                {loading ? <span className="spinner" /> : 'Create Product'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
