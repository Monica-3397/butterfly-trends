import { useState, useEffect } from 'react';
import { createInventory, getInventory, getProducts, getColours, updateInventory, deleteInventory } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiLayers, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { FiPlus, FiX, FiLayers, FiEdit2, FiTrash2 } from 'react-icons/fi';

function stockBadge(qty) {
    if (qty < 10) return { label: 'Low Stock', cls: 'badge-red' };
    if (qty < 30) return { label: 'Medium', cls: 'badge-yellow' };
    return { label: 'In Stock', cls: 'badge-green' };
}

export default function Inventory() {
    const [inventory, setInventory] = useState([]);
    const [products, setProducts] = useState([]);
    const [colours, setColours] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedInventory, setSelectedInventory] = useState(null);
    const [modalMode, setModalMode] = useState('create');
    const [selectedInventory, setSelectedInventory] = useState(null);
    const [productId, setProductId] = useState('');
    const [colourId, setColourId] = useState('');
    const [productSizeId, setProductSizeId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [processing, setProcessing] = useState(false);
    const [processing, setProcessing] = useState(false);
    const { addToast } = useToast();

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const result = await getInventory();
            if (result.inventory) {
                setInventory(result.inventory);
            }
        } catch (error) {
            console.error("Fetch Inventory Error:", error);
            addToast('Failed to fetch inventory from server', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdownData = async () => {
        try {
            const [pResult, cResult, sResult] = await Promise.all([getProducts(), getColours(), getProductSizes()]);
            if (pResult.products) setProducts(pResult.products);
            if (cResult.colours) setColours(cResult.colours);
            if (sResult.product_sizes) setSizes(sResult.product_sizes);
        } catch (error) {
            console.error("Fetch Dropdown Data Error:", error);
        }
    };

    useEffect(() => {
        fetchInventory();
        fetchDropdownData();
    }, []);

    const openCreateModal = () => {
        setModalMode('create');
        setProductId('');
        setColourId('');
        setQuantity('');
        setSelectedInventory(null);
        setShowModal(true);
    };

    const openEditModal = (row) => {
        setModalMode('edit');
        // Need IDs, but table might only have names. 
        // We'll try to find IDs by name if they aren't in the object, 
        // but typically the API should return ids.
        setProductId(row.product_id || products.find(p => p.name === row.product)?.id || '');
        setColourId(row.colour_id || colours.find(c => c.name === row.colour)?.id || '');
        setQuantity(row.quantity.toString());
        setSelectedInventory(row);
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const qty = parseInt(quantity, 10);
        const pId = parseInt(productId, 10);
        const cId = parseInt(colourId, 10);

        if (!pId || !cId || isNaN(qty) || qty <= 0) {
            addToast('All fields are required and quantity must be positive', 'error');
            return;
        }

        setProcessing(true);
        setProcessing(true);
        try {
            if (modalMode === 'create') {
                await createInventory(pId, cId, qty);
                addToast('Inventory record added!', 'success');
            } else {
                await updateInventory(selectedInventory.id, pId, cId, qty);
                addToast('Inventory record updated!', 'success');
            }

            setShowModal(false);
            await fetchInventory();
        } catch (error) {
            console.error("Action Error:", error);
            addToast(error.message || 'Failed to process request', 'error');
            console.error("Action Error:", error);
            addToast(error.message || 'Failed to process request', 'error');
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this inventory record?')) return;

        try {
            await deleteInventory(id);
            addToast('Inventory record deleted', 'success');
            await fetchInventory();
        } catch (error) {
            console.error("Delete Error:", error);
            addToast('Failed to delete inventory record', 'error');
            setProcessing(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this inventory record?')) return;

        try {
            await deleteInventory(id);
            addToast('Inventory record deleted', 'success');
            await fetchInventory();
        } catch (error) {
            console.error("Delete Error:", error);
            addToast('Failed to delete inventory record', 'error');
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <div>
            {/* Header */}
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Inventory</h1>
                    <p>Track stock levels across all products and colours.</p>
                </div>
                <button className="btn btn-add" onClick={openCreateModal}>
                <button className="btn btn-add" onClick={openCreateModal}>
                    <FiPlus size={18} />
                    Add
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="table-wrapper">
                    <div className="loading-state">
                        <span className="spinner spinner-dark" />
                        <p>Loading inventory...</p>
                    </div>
                </div>
            ) : inventory.length === 0 ? (
                <div className="table-wrapper">
                    <div className="empty-state">
                        <div className="empty-state-icon"><FiLayers /></div>
                        <h3>No inventory records yet</h3>
                        <p>Click &quot;+ Add&quot; to create your first record.</p>
                    </div>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Product</th>
                                <th>Colour</th>
                                <th>Size</th>
                                <th>Quantity</th>
                                <th>Stock Status</th>
                                <th>Last Updated</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {inventory.map((row) => {
                            {inventory.map((row) => {
                                const badge = stockBadge(row.quantity);
                                return (
                                    <tr key={row.id}>
                                        <td className="cell-id">{row.id}</td>
                                        <td className="cell-name">{row.product}</td>
                                        <td>{row.colour}</td>
                                        <td>{row.size}</td>
                                        <td style={{ fontWeight: 600 }}>{row.quantity.toLocaleString()}</td>
                                        <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                                        <td className="cell-date">{formatDate(row.updated_date)}</td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button className="icon-btn-action edit" onClick={() => openEditModal(row)} title="Edit">
                                                    <FiEdit2 size={16} />
                                                </button>
                                                <button className="icon-btn-action delete" onClick={() => handleDelete(row.id)} title="Delete">
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button className="icon-btn-action edit" onClick={() => openEditModal(row)} title="Edit">
                                                    <FiEdit2 size={16} />
                                                </button>
                                                <button className="icon-btn-action delete" onClick={() => handleDelete(row.id)} title="Delete">
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{modalMode === 'create' ? 'Add Inventory Record' : 'Edit Inventory Record'}</h2>
                            <h2>{modalMode === 'create' ? 'Add Inventory Record' : 'Edit Inventory Record'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="inv-product">Product</label>
                                <select
                                    id="inv-product"
                                    value={productId}
                                    onChange={(e) => setProductId(e.target.value)}
                                    required
                                    autoFocus
                                >
                                    <option value="">Select a product…</option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="inv-colour">Colour</label>
                                <select
                                    id="inv-colour"
                                    value={colourId}
                                    onChange={(e) => setColourId(e.target.value)}
                                    required
                                >
                                    <option value="">Select a Colour...</option>
                                    {colours.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="inv-size">Product Size</label>
                                <select
                                    id="inv-size"
                                    value={productSizeId}
                                    onChange={(e) => setProductSizeId(e.target.value)}
                                    required
                                >
                                    <option value="">Select a size…</option>
                                    {sizes.map((s) => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="inv-quantity">Quantity</label>
                                <input
                                    id="inv-quantity"
                                    type="number"
                                    placeholder="e.g. 150"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    min="1"
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-create" disabled={processing}>
                                {processing ? <span className="spinner" /> : modalMode === 'create' ? 'Add Record' : 'Update Record'}
                            <button type="submit" className="btn btn-create" disabled={processing}>
                                {processing ? <span className="spinner" /> : modalMode === 'create' ? 'Add Record' : 'Update Record'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
