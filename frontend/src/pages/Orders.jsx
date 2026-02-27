import { useState, useEffect } from 'react';
import {
    getCustomerStats,
    getCustomerOrders,
    getProducts,
    getColours,
    getProductSizes,
    createOrder,
    deleteOrder
} from '../services/api';
import { useToast } from '../components/Toast';
import {
    FiSearch,
    FiPlus,
    FiShoppingCart,
    FiUser,
    FiChevronRight,
    FiCalendar,
    FiBox,
    FiTrash2,
    FiX,
    FiMapPin
} from 'react-icons/fi';

export default function Orders() {
    const [customers, setCustomers] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customerOrders, setCustomerOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
    const [showAddModal, setShowAddModal] = useState(false);
    const { addToast } = useToast();

    // Field data for modal
    const [products, setProducts] = useState([]);
    const [colours, setColours] = useState([]);
    const [sizes, setSizes] = useState([]);

    // New Order state
    const [newOrder, setNewOrder] = useState({
        product_id: '',
        colour_id: '',
        product_size_id: '',
        quantity: 1,
        custom_message: ''
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const statsData = await getCustomerStats();
            setCustomers(statsData.stats || []);

            const [pData, cData, sData] = await Promise.all([
                getProducts(),
                getColours(),
                getProductSizes()
            ]);
            setProducts(pData.products || []);
            setColours(cData.colours || []);
            setSizes(sData.sizes || []);
        } catch (err) {
            addToast(err.message || 'Failed to initialize data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectCustomer = async (customer) => {
        setSelectedCustomer(customer);
        setOrdersLoading(true);
        try {
            const data = await getCustomerOrders(customer.id);
            setCustomerOrders(data.orders || []);
        } catch (err) {
            addToast('Failed to fetch orders', 'error');
        } finally {
            setOrdersLoading(false);
        }
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        if (!selectedCustomer) return;

        try {
            await createOrder({
                ...newOrder,
                customer_id: selectedCustomer.id,
                product_id: parseInt(newOrder.product_id),
                colour_id: parseInt(newOrder.colour_id),
                product_size_id: parseInt(newOrder.product_size_id),
                quantity: parseInt(newOrder.quantity)
            });
            addToast('Order placed successfully!', 'success');
            setShowAddModal(false);
            setNewOrder({ product_id: '', colour_id: '', product_size_id: '', quantity: 1, custom_message: '' });
            handleSelectCustomer(selectedCustomer); // Refresh
            // Refresh stats to update master list
            const statsData = await getCustomerStats();
            setCustomers(statsData.stats || []);
        } catch (err) {
            addToast(err.message || 'Failed to place order', 'error');
        }
    };

    const handleDeleteOrder = async (id) => {
        if (!window.confirm('Delete this order?')) return;
        try {
            await deleteOrder(id);
            addToast('Order deleted', 'success');
            handleSelectCustomer(selectedCustomer);
            const statsData = await getCustomerStats();
            setCustomers(statsData.stats || []);
        } catch (err) {
            addToast('Failed to delete', 'error');
        }
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredCustomers = customers
        .filter(c =>
            c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.id.toString().includes(searchTerm)
        )
        .sort((a, b) => {
            const valA = a[sortConfig.key];
            const valB = b[sortConfig.key];
            if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

    return (
        <div className="orders-page master-detail-layout">
            {/* Left Panel: Customer Master List */}
            <div className="master-panel">
                <div className="panel-header">
                    <h2>Customers</h2>
                    <div className="search-box">
                        <FiSearch />
                        <input
                            type="text"
                            placeholder="Search customers..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="panel-sort">
                    <button className={sortConfig.key === 'name' ? 'active' : ''} onClick={() => handleSort('name')}>Name</button>
                    <button className={sortConfig.key === 'order_count' ? 'active' : ''} onClick={() => handleSort('order_count')}>Orders</button>
                    <button className={sortConfig.key === 'total_quantity' ? 'active' : ''} onClick={() => handleSort('total_quantity')}>Value</button>
                </div>
                <div className="master-list">
                    {loading ? (
                        <div className="p-4 text-center">Loading customers...</div>
                    ) : filteredCustomers.length === 0 ? (
                        <div className="p-4 text-center opacity-50">No customers found</div>
                    ) : filteredCustomers.map(c => (
                        <div
                            key={c.id}
                            className={`master-item ${selectedCustomer?.id === c.id ? 'active' : ''}`}
                            onClick={() => handleSelectCustomer(c)}
                        >
                            <div className="item-avatar">{c.name?.charAt(0)}</div>
                            <div className="item-content">
                                <div className="item-title">{c.name}</div>
                                <div className="item-meta">
                                    <span>ID: #{c.id}</span>
                                    <span className="dot">•</span>
                                    <span>{c.order_count} Orders</span>
                                    <span className="dot">•</span>
                                    <span>{c.total_quantity} qty</span>
                                </div>
                            </div>
                            <FiChevronRight className="item-arrow" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Panel: Customer Order Details */}
            <div className="detail-panel">
                {selectedCustomer ? (
                    <>
                        <div className="panel-header">
                            <div className="customer-detail-header">
                                <div className="customer-info-main">
                                    <h1>{selectedCustomer.name}</h1>
                                    <div className="customer-badges">
                                        <span className="badge badge-indigo">
                                            <FiUser /> ID: {selectedCustomer.id}
                                        </span>
                                        <span className="badge badge-teal">
                                            <FiShoppingCart /> {selectedCustomer.order_count} Orders
                                        </span>
                                    </div>
                                    {selectedCustomer.address && (
                                        <p className="customer-address">
                                            <FiMapPin /> {selectedCustomer.address}
                                        </p>
                                    )}
                                </div>
                                <button className="btn btn-create" onClick={() => setShowAddModal(true)}>
                                    <FiPlus /> New Order
                                </button>
                            </div>
                        </div>

                        <div className="detail-content">
                            {ordersLoading ? (
                                <div className="detail-loading">
                                    <div className="spinner"></div>
                                    <p>Loading orders...</p>
                                </div>
                            ) : customerOrders.length === 0 ? (
                                <div className="empty-state">
                                    <FiShoppingCart />
                                    <h3>No orders yet</h3>
                                    <p>Start by creating the first order for this customer.</p>
                                </div>
                            ) : (
                                <div className="order-grid">
                                    {customerOrders.map(order => (
                                        <div key={order.id} className="order-card-premium">
                                            <div className="order-card-header">
                                                <div className="order-id">ORD-{String(order.id).padStart(4, '0')}</div>
                                                <div className="order-date">
                                                    <FiCalendar /> {new Date(order.created_date).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <div className="order-body">
                                                <div className="order-item-row">
                                                    <div className="item-icon"><FiBox /></div>
                                                    <div className="item-details">
                                                        <div className="item-name">{order.product_name}</div>
                                                        <div className="item-specs">
                                                            {order.colour_name} / {order.size_name}
                                                        </div>
                                                    </div>
                                                    <div className="item-qty">x{order.quantity}</div>
                                                </div>
                                                {order.custom_message && (
                                                    <div className="order-note-box">
                                                        <div className="note-label">Note:</div>
                                                        <div className="note-text">{order.custom_message}</div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="order-footer">
                                                <button
                                                    className="btn-text-danger"
                                                    onClick={() => handleDeleteOrder(order.id)}
                                                >
                                                    <FiTrash2 /> Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="detail-placeholder">
                        <FiUser />
                        <h2>Select a customer</h2>
                        <p>Choose a customer from the left list to view and manage their orders.</p>
                    </div>
                )}
            </div>

            {/* Add Order Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-card" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Place New Order</h2>
                            <button className="modal-close" onClick={() => setShowAddModal(false)}><FiX /></button>
                        </div>
                        <form onSubmit={handleCreateOrder} className="premium-form">
                            <div className="form-group">
                                <label>Product *</label>
                                <select
                                    value={newOrder.product_id}
                                    onChange={e => setNewOrder({ ...newOrder, product_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Product...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div className="form-row" style={{ display: 'flex', gap: '12px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Colour *</label>
                                    <select
                                        value={newOrder.colour_id}
                                        onChange={e => setNewOrder({ ...newOrder, colour_id: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Colour...</option>
                                        {colours.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Size *</label>
                                    <select
                                        value={newOrder.product_size_id}
                                        onChange={e => setNewOrder({ ...newOrder, product_size_id: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Size...</option>
                                        {sizes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Quantity *</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={newOrder.quantity}
                                    onChange={e => setNewOrder({ ...newOrder, quantity: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Custom Message</label>
                                <textarea
                                    placeholder="Any special instructions?"
                                    value={newOrder.custom_message}
                                    onChange={e => setNewOrder({ ...newOrder, custom_message: e.target.value })}
                                    rows="3"
                                />
                            </div>
                            <div className="modal-actions" style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-create" style={{ flex: 1 }}>Place Order</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
