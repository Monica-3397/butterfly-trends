import { useState, useEffect } from 'react';
import { createProduct, getProducts, updateProduct, deleteProduct } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiBox, FiEdit2, FiTrash2, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [productName, setProductName] = useState('');
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const { addToast } = useToast();

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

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

    // Pagination logic
    const totalPages = Math.ceil(products.length / itemsPerPage);
    const paginatedProducts = products.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const openCreateModal = () => {
        setModalMode('create');
        setProductName('');
        setSelectedProduct(null);
        setShowModal(true);
    };

    const openEditModal = (product) => {
        setModalMode('edit');
        setProductName(product.name);
        setSelectedProduct(product);
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const name = productName.trim();

        if (!name) {
            addToast('Product name is required', 'error');
            return;
        }
        if (name.length > 100) {
            addToast('Product name must be 100 characters or fewer', 'error');
            return;
        }

        setProcessing(true);
        try {
            if (modalMode === 'create') {
                await createProduct(name);
                addToast('Product created successfully!', 'success');
            } else {
                await updateProduct(selectedProduct.id, name);
                addToast('Product updated successfully!', 'success');
            }

            setProductName('');
            setShowModal(false);

            // Refresh the list from the database so we have the real ID and CreatedDate
            await fetchProducts();
        } catch (error) {
            console.error("Action Error:", error);
            addToast(error.message || 'Failed to process request', 'error');
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;

        try {
            await deleteProduct(id);
            addToast('Product deleted successfully', 'success');
            await fetchProducts();
            // Adjust page if we deleted the last item on the current page
            if (paginatedProducts.length === 1 && currentPage > 1) {
                setCurrentPage(currentPage - 1);
            }
        } catch (error) {
            console.error("Delete Error:", error);
            addToast('Failed to delete product', 'error');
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
                <button className="btn btn-add" onClick={openCreateModal}>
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
                <>
                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Product Name</th>
                                    <th>Date Added</th>
                                    <th style={{ width: '40px' }}></th>
                                    <th style={{ width: '40px' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedProducts.map((p, i) => (
                                    <tr key={p.id}>
                                        <td className="cell-id">{p.id}</td>
                                        <td className="cell-name">{p.name}</td>
                                        <td className="cell-date">{formatDate(p.created_date)}</td>
                                        <td style={{ textAlign: 'center', paddingRight: 0 }}>
                                            <button className="icon-btn-action edit" onClick={() => openEditModal(p)} title="Edit">
                                                <FiEdit2 size={14} />
                                            </button>
                                        </td>
                                        <td style={{ textAlign: 'center' }}>
                                            <button className="icon-btn-action delete" onClick={() => handleDelete(p.id)} title="Delete">
                                                <FiTrash2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="pagination">
                            <button
                                className="page-btn"
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                            >
                                <FiChevronLeft size={18} /> Previous
                            </button>
                            <div className="page-info">
                                Page <strong>{currentPage}</strong> of {totalPages}
                            </div>
                            <button
                                className="page-btn"
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                            >
                                Next <FiChevronRight size={18} />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{modalMode === 'create' ? 'New Product' : 'Edit Product'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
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
                            <button type="submit" className="btn btn-create" disabled={processing}>
                                {processing ? <span className="spinner" /> : modalMode === 'create' ? 'Create Product' : 'Update Product'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
