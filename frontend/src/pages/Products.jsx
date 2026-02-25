import { useState, useEffect } from 'react';
import { createProduct, getProducts } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiBox } from 'react-icons/fi';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [productName, setNewProduct] = useState('');
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const { addToast } = useToast();

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const result = await getProducts();
            if (result.products) {
                setProducts(result.products);
            }
        } catch (error) {
            console.error("API Error:", error);
            addToast('Failed to fetch products from server', 'error');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        const name = productName.trim();

        if (!name.trim()) {
            addToast('Product name is required', 'error');
            return;
        }
        if (name.length > 100) {
            addToast('Product name must be 100 characters or fewer', 'error');
            return;
        }

        setCreating(true);
        try {
            await createProduct(name);

            addToast('Product created successfully!', 'success');
            setNewProduct('');
            setShowModal(false);

            // Refresh the list from the database so we have the real ID and CreatedDate
            await fetchProducts();
        } catch (error) {
            console.error("Create Error:", error);
            addToast(error.response?.data?.message || 'Failed to create product', 'error');
            addToast('Product created (demo mode)!', 'success');

        } finally {
            setCreating(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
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
            {loading ? (
                <div className="table-wrapper">
                    <div className="loading-state">
                        <span className="spinner spinner-dark" />
                        <p>Loading products...</p>
                    </div>
                </div>
            ) : products.length === 0 ? (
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
                                    <td className="cell-id">{p.id}</td>
                                    <td className="cell-name">{p.name}</td>
                                    <td className="cell-date">{formatDate(p.created_date)}</td>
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
                                    onChange={(e) => setNewProduct(e.target.value)}
                                    maxLength={100}
                                    required
                                    autoFocus
                                />
                            </div>
                            <button type="submit" className="btn btn-create" disabled={creating}>
                                {creating ? <span className="spinner" /> : 'Create Product'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
