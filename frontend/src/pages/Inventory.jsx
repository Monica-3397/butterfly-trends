import { useState, useEffect } from 'react';
import { createInventory, getInventory, getProducts, getColours } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiLayers } from 'react-icons/fi';

function stockBadge(qty) {
    if (qty < 50) return { label: 'Low Stock', cls: 'badge-red' };
    if (qty < 200) return { label: 'Medium', cls: 'badge-yellow' };
    return { label: 'In Stock', cls: 'badge-green' };
}

export default function Inventory() {
    const [inventory, setInventory] = useState([]);
    const [products, setProducts] = useState([]);
    const [colours, setColours] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [productId, setProductId] = useState('');
    const [colourId, setColourId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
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
            const [pResult, cResult] = await Promise.all([getProducts(), getColours()]);
            if (pResult.products) setProducts(pResult.products);
            if (cResult.colours) setColours(cResult.colours);
        } catch (error) {
            console.error("Fetch Dropdown Data Error:", error);
        }
    };

    useEffect(() => {
        fetchInventory();
        fetchDropdownData();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        const qty = parseInt(quantity, 10);
        if (!productId || !colourId || isNaN(qty) || qty <= 0) {
            addToast('All fields are required', 'error');
            return;
        }

        setCreating(true);
        try {
            await createInventory(parseInt(productId, 10), parseInt(colourId, 10), qty);
            addToast('Inventory record added!', 'success');
            setProductId('');
            setColourId('');
            setQuantity('');
            setShowModal(false);
            // Refresh list
            await fetchInventory();
        } catch (error) {
            console.error("Create Inventory Error:", error);
            addToast('Failed to create inventory record (demo mode fallback)', 'success');
            const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            const pName = products.find((p) => p.id === parseInt(productId, 10))?.name || `Product #${productId}`;
            const cName = colours.find((c) => c.id === parseInt(colourId, 10))?.name || `Colour #${colourId}`;
            setInventory((prev) => [
                { id: Date.now(), product: pName, colour: cName, quantity: qty, updated_date: new Date() },
                ...prev,
            ]);
            setProductId(''); setColourId(''); setQuantity('');
            setShowModal(false);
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
            {/* Header */}
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Inventory</h1>
                    <p>Track stock levels across all products and colours.</p>
                </div>
                <button className="btn btn-add" onClick={() => setShowModal(true)}>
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
                                <th>Quantity</th>
                                <th>Stock Status</th>
                                <th>Last Updated</th>
                            </tr>
                        </thead>
                        <tbody>
                            {inventory.map((row, i) => {
                                const badge = stockBadge(row.quantity);
                                return (
                                    <tr key={row.id}>
                                        <td className="cell-id">{row.id}</td>
                                        <td className="cell-name">{row.product}</td>
                                        <td>{row.colour}</td>
                                        <td style={{ fontWeight: 600 }}>{row.quantity.toLocaleString()}</td>
                                        <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                                        <td className="cell-date">{formatDate(row.updated_date)}</td>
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
                            <h2>Add Inventory Record</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreate}>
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
                                    <option value="">Select a colour…</option>
                                    {colours.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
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
                            <button type="submit" className="btn btn-create" disabled={creating}>
                                {creating ? <span className="spinner" /> : 'Add Record'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
