import { useState } from 'react';
import { createOrder } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiShoppingCart } from 'react-icons/fi';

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

const INITIAL_ORDERS = [
    { id: 91, product: 'Classic Tee', qty: 24, message: 'Rush delivery needed', status: 'Shipped', statusCls: 'badge-green', date: '21 Feb 2026' },
    { id: 90, product: 'Hoodie Deluxe', qty: 6, message: '', status: 'Processing', statusCls: 'badge-purple', date: '20 Feb 2026' },
    { id: 89, product: 'Slim Joggers', qty: 12, message: 'Gift wrap please', status: 'Pending', statusCls: 'badge-yellow', date: '20 Feb 2026' },
    { id: 88, product: 'Varsity Jacket', qty: 4, message: '', status: 'Pending', statusCls: 'badge-yellow', date: '19 Feb 2026' },
    { id: 87, product: 'Polo Shirt', qty: 30, message: 'Corporate order', status: 'Shipped', statusCls: 'badge-green', date: '18 Feb 2026' },
    { id: 86, product: 'Cargo Shorts', qty: 15, message: '', status: 'Processing', statusCls: 'badge-purple', date: '17 Feb 2026' },
    { id: 85, product: 'Trench Coat', qty: 8, message: 'Priority shipping', status: 'Shipped', statusCls: 'badge-green', date: '15 Feb 2026' },
    { id: 84, product: 'Silk Blouse', qty: 3, message: '', status: 'Cancelled', statusCls: 'badge-red', date: '14 Feb 2026' },
];

export default function Orders() {
    const [orders, setOrders] = useState(INITIAL_ORDERS);
    const [showModal, setShowModal] = useState(false);
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [customMessage, setCustomMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleCreate = async (e) => {
        e.preventDefault();
        const qty = parseInt(quantity, 10);
        if (!productId || isNaN(qty) || qty <= 0) {
            addToast('Product and a valid quantity are required', 'error');
            return;
        }
        if (customMessage.length > 150) {
            addToast('Custom message must be 150 characters or fewer', 'error');
            return;
        }
        setLoading(true);
        try {
            await createOrder(parseInt(productId, 10), qty, customMessage.trim());
        } catch {
            // demo mode
        } finally {
            const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            const pName = PRODUCTS.find((p) => p.id === parseInt(productId, 10))?.name || `Product #${productId}`;
            const newId = Math.max(...orders.map((o) => o.id)) + 1;
            setOrders((prev) => [
                {
                    id: newId,
                    product: pName,
                    qty,
                    message: customMessage.trim(),
                    status: 'Pending',
                    statusCls: 'badge-yellow',
                    date: today,
                },
                ...prev,
            ]);
            addToast('Order placed successfully!', 'success');
            setProductId(''); setQuantity(''); setCustomMessage('');
            setShowModal(false);
            setLoading(false);
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Orders</h1>
                    <p>View and manage all customer orders.</p>
                </div>
                <button className="btn btn-add" onClick={() => setShowModal(true)}>
                    <FiPlus size={18} />
                    Add
                </button>
            </div>

            {/* Table */}
            {orders.length === 0 ? (
                <div className="table-wrapper">
                    <div className="empty-state">
                        <div className="empty-state-icon"><FiShoppingCart /></div>
                        <h3>No orders yet</h3>
                        <p>Click &quot;+ Add&quot; to place your first order.</p>
                    </div>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Product</th>
                                <th>Qty</th>
                                <th>Note</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((o) => (
                                <tr key={o.id}>
                                    <td className="cell-id">ORD-{String(o.id).padStart(4, '0')}</td>
                                    <td className="cell-name">{o.product}</td>
                                    <td style={{ fontWeight: 600 }}>{o.qty}</td>
                                    <td className="cell-msg">{o.message || <span style={{ opacity: 0.4 }}>—</span>}</td>
                                    <td><span className={`badge ${o.statusCls}`}>{o.status}</span></td>
                                    <td className="cell-date">{o.date}</td>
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
                            <h2>Place New Order</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label htmlFor="order-product">Product</label>
                                <select
                                    id="order-product"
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
                                <label htmlFor="order-quantity">Quantity</label>
                                <input
                                    id="order-quantity"
                                    type="number"
                                    placeholder="e.g. 10"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    min="1"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="order-message">
                                    Note <span style={{ fontWeight: 400, opacity: 0.6 }}>(optional)</span>
                                </label>
                                <textarea
                                    id="order-message"
                                    placeholder="Add a note for this order…"
                                    value={customMessage}
                                    onChange={(e) => setCustomMessage(e.target.value)}
                                    maxLength={150}
                                    rows={3}
                                />
                                <div className="char-count">{customMessage.length}/150</div>
                            </div>
                            <button type="submit" className="btn btn-create" disabled={loading}>
                                {loading ? <span className="spinner" /> : 'Place Order'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
