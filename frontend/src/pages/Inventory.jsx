import { useState } from 'react';
import { createInventory } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiLayers } from 'react-icons/fi';

const PRODUCTS = [
    { id: 1, name: 'Classic Tee' },
    { id: 2, name: 'Hoodie Deluxe' },
    { id: 3, name: 'Slim Joggers' },
    { id: 4, name: 'Varsity Jacket' },
    { id: 5, name: 'Polo Shirt' },
    { id: 6, name: 'Cargo Shorts' },
    { id: 7, name: 'Trench Coat' },
    { id: 8, name: 'Silk Blouse' },
];

const COLOURS = [
    { id: 1, name: 'Crimson' },
    { id: 2, name: 'Navy' },
    { id: 3, name: 'Emerald' },
    { id: 4, name: 'Gold' },
    { id: 5, name: 'Lavender' },
    { id: 6, name: 'Coral' },
    { id: 7, name: 'Teal' },
    { id: 8, name: 'Charcoal' },
];

const INITIAL_INVENTORY = [
    { id: 1, product: 'Classic Tee', colour: 'Crimson', quantity: 320, updated: '15 Feb 2026' },
    { id: 2, product: 'Classic Tee', colour: 'Navy', quantity: 187, updated: '15 Feb 2026' },
    { id: 3, product: 'Hoodie Deluxe', colour: 'Charcoal', quantity: 42, updated: '18 Feb 2026' },
    { id: 4, product: 'Hoodie Deluxe', colour: 'Emerald', quantity: 95, updated: '18 Feb 2026' },
    { id: 5, product: 'Slim Joggers', colour: 'Teal', quantity: 210, updated: '12 Feb 2026' },
    { id: 6, product: 'Varsity Jacket', colour: 'Gold', quantity: 28, updated: '10 Feb 2026' },
    { id: 7, product: 'Polo Shirt', colour: 'Lavender', quantity: 156, updated: '20 Feb 2026' },
    { id: 8, product: 'Polo Shirt', colour: 'Coral', quantity: 74, updated: '20 Feb 2026' },
    { id: 9, product: 'Cargo Shorts', colour: 'Charcoal', quantity: 8, updated: '08 Feb 2026' },
    { id: 10, product: 'Trench Coat', colour: 'Crimson', quantity: 500, updated: '05 Feb 2026' },
];

function stockBadge(qty) {
    if (qty < 50) return { label: 'Low Stock', cls: 'badge-red' };
    if (qty < 200) return { label: 'Medium', cls: 'badge-yellow' };
    return { label: 'In Stock', cls: 'badge-green' };
}

export default function Inventory() {
    const [inventory, setInventory] = useState(INITIAL_INVENTORY);
    const [showModal, setShowModal] = useState(false);
    const [productId, setProductId] = useState('');
    const [colourId, setColourId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleCreate = async (e) => {
        e.preventDefault();
        const qty = parseInt(quantity, 10);
        if (!productId || !colourId || isNaN(qty) || qty <= 0) {
            addToast('All fields are required', 'error');
            return;
        }
        setLoading(true);
        try {
            await createInventory(parseInt(productId, 10), parseInt(colourId, 10), qty);
        } catch {
            // demo mode
        } finally {
            const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            const pName = PRODUCTS.find((p) => p.id === parseInt(productId, 10))?.name || `Product #${productId}`;
            const cName = COLOURS.find((c) => c.id === parseInt(colourId, 10))?.name || `Colour #${colourId}`;
            setInventory((prev) => [
                { id: prev.length + 1, product: pName, colour: cName, quantity: qty, updated: today },
                ...prev,
            ]);
            addToast('Inventory record added!', 'success');
            setProductId(''); setColourId(''); setQuantity('');
            setShowModal(false);
            setLoading(false);
        }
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
            {inventory.length === 0 ? (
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
                                        <td className="cell-id">{String(i + 1).padStart(2, '0')}</td>
                                        <td className="cell-name">{row.product}</td>
                                        <td>{row.colour}</td>
                                        <td style={{ fontWeight: 600 }}>{row.quantity.toLocaleString()}</td>
                                        <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                                        <td className="cell-date">{row.updated}</td>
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
                                    {PRODUCTS.map((p) => (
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
                                    {COLOURS.map((c) => (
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
                            <button type="submit" className="btn btn-create" disabled={loading}>
                                {loading ? <span className="spinner" /> : 'Add Record'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
