import { useState, useEffect } from 'react';
import {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer
} from '../services/api';
import { useToast } from '../components/Toast';
import {
    FiPlus,
    FiSearch,
    FiEdit2,
    FiTrash2,
    FiCheck,
    FiX,
    FiMail,
    FiPhone,
    FiMapPin,
    FiEye,
    FiDollarSign,
    FiCreditCard
} from 'react-icons/fi';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const { showToast } = useToast();

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        payment_mode: 'UPI',
        paid_status: 'N'
    });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            const data = await getCustomers();
            setCustomers(data.customers || []);
        } catch (err) {
            showToast(err.message || 'Failed to fetch customers', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (mode, customer = null) => {
        setModalMode(mode);
        if (mode === 'edit' && customer) {
            setSelectedCustomer(customer);
            setFormData({
                name: customer.name || '',
                email: customer.email || '',
                phone: customer.phone || '',
                address: customer.address || '',
                payment_mode: customer.payment_mode || 'UPI',
                paid_status: customer.paid_status || 'N'
            });
        } else {
            setSelectedCustomer(null);
            setFormData({
                name: '',
                email: '',
                phone: '',
                address: '',
                payment_mode: 'UPI',
                paid_status: 'N'
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.email && !formData.phone) {
            showToast('Either email or phone is required', 'warning');
            return;
        }

        try {
            if (modalMode === 'add') {
                await createCustomer(formData);
                showToast('Customer created successfully', 'success');
            } else {
                await updateCustomer(selectedCustomer.id, formData);
                showToast('Customer updated successfully', 'success');
            }
            setShowModal(false);
            fetchCustomers();
        } catch (err) {
            showToast(err.message || 'Action failed', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this customer?')) return;
        try {
            await deleteCustomer(id);
            showToast('Customer deleted successfully', 'success');
            fetchCustomers();
        } catch (err) {
            showToast(err.message || 'Delete failed', 'error');
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone?.toString().includes(searchTerm)
    );

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1>Customers</h1>
                    <p>Manage your client database and payment statuses</p>
                </div>
                <button className="btn btn-create" onClick={() => handleOpenModal('add')}>
                    <FiPlus /> Add Customer
                </button>
            </header>

            {/* Dashboard Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#EEF2FF', color: '#6366F1' }}><FiEye /></div>
                    <div className="stat-label">Total Customers</div>
                    <div className="stat-value">{customers.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#ECFDF5', color: '#10B981' }}><FiCheck /></div>
                    <div className="stat-label">Paid Full</div>
                    <div className="stat-value">{customers.filter(c => c.paid_status === 'Y').length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#FFF1F2', color: '#E11D48' }}><FiX /></div>
                    <div className="stat-label">Pending Payment</div>
                    <div className="stat-value">{customers.filter(c => c.paid_status === 'N').length}</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <div className="search-box">
                        <FiSearch />
                        <input
                            type="text"
                            placeholder="Search by name, email or phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Contact Info</th>
                                <th>Address</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="7" className="text-center">Loading...</td></tr>
                            ) : filteredCustomers.length === 0 ? (
                                <tr><td colSpan="7" className="text-center">No customers found</td></tr>
                            ) : filteredCustomers.map(customer => (
                                <tr key={customer.id}>
                                    <td><span className="badge badge-id">#{customer.id}</span></td>
                                    <td>
                                        <div className="customer-info-cell">
                                            <div className="avatar-small">{customer.name?.charAt(0)}</div>
                                            <span className="font-semibold">{customer.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="contact-info">
                                            {customer.email && <div className="contact-item"><FiMail /> {customer.email}</div>}
                                            {customer.phone && <div className="contact-item"><FiPhone /> {customer.phone}</div>}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="address-cell" title={customer.address}>
                                            <FiMapPin /> {customer.address?.substring(0, 30)}{customer.address?.length > 30 ? '...' : ''}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`payment-badge ${customer.payment_mode?.toLowerCase()}`}>
                                            {customer.payment_mode === 'UPI' ? <FiCreditCard /> : <FiDollarSign />}
                                            {customer.payment_mode}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${customer.paid_status === 'Y' ? 'success' : 'danger'}`}>
                                            {customer.paid_status === 'Y' ? 'Paid' : 'Unpaid'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="actions-cell">
                                            <button className="btn-icon" title="Edit" onClick={() => handleOpenModal('edit', customer)}>
                                                <FiEdit2 size={16} />
                                            </button>
                                            <button className="btn-icon delete" title="Delete" onClick={() => handleDelete(customer.id)}>
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{modalMode === 'add' ? 'Add New Customer' : 'Edit Customer'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="premium-form">
                            <div className="form-grid">
                                <div className="form-group full-width">
                                    <label>Customer Name *</label>
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <div className="input-with-icon">
                                        <FiMail />
                                        <input
                                            type="email"
                                            placeholder="email@example.com"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <div className="input-with-icon">
                                        <FiPhone />
                                        <input
                                            type="tel"
                                            placeholder="Phone Number"
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="form-group full-width">
                                    <label>Shipping Address *</label>
                                    <div className="input-with-icon">
                                        <FiMapPin />
                                        <textarea
                                            placeholder="Enter full address"
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            required
                                            rows="3"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Payment Mode</label>
                                    <div className="radio-group">
                                        <label className={`radio-tile ${formData.payment_mode === 'UPI' ? 'active' : ''}`}>
                                            <input
                                                type="radio"
                                                name="payment_mode"
                                                value="UPI"
                                                checked={formData.payment_mode === 'UPI'}
                                                onChange={e => setFormData({ ...formData, payment_mode: e.target.value })}
                                            />
                                            <FiCreditCard />
                                            <span>UPI</span>
                                        </label>
                                        <label className={`radio-tile ${formData.payment_mode === 'Cash' ? 'active' : ''}`}>
                                            <input
                                                type="radio"
                                                name="payment_mode"
                                                value="Cash"
                                                checked={formData.payment_mode === 'Cash'}
                                                onChange={e => setFormData({ ...formData, payment_mode: e.target.value })}
                                            />
                                            <FiDollarSign />
                                            <span>Cash</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Paid Status</label>
                                    <div className="toggle-group">
                                        <label className={`toggle-option ${formData.paid_status === 'Y' ? 'active success' : ''}`}>
                                            <input
                                                type="radio"
                                                name="paid_status"
                                                value="Y"
                                                checked={formData.paid_status === 'Y'}
                                                onChange={e => setFormData({ ...formData, paid_status: e.target.value })}
                                            />
                                            Paid
                                        </label>
                                        <label className={`toggle-option ${formData.paid_status === 'N' ? 'active danger' : ''}`}>
                                            <input
                                                type="radio"
                                                name="paid_status"
                                                value="N"
                                                checked={formData.paid_status === 'N'}
                                                onChange={e => setFormData({ ...formData, paid_status: e.target.value })}
                                            />
                                            Unpaid
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-create">
                                    {modalMode === 'add' ? 'Create Customer' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
