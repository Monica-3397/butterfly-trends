import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updatePassword } from '../services/api';
import {
    FiHome,
    FiBox,
    FiDroplet,
    FiLayers,
    FiShoppingCart,
    FiUser,
    FiLogOut,
    FiSettings,
    FiX,
    FiLock,
    FiAlertCircle
} from 'react-icons/fi';

const navItems = [
    { to: '/', label: 'Dashboard', icon: <FiHome />, adminOnly: false },
    { to: '/products', label: 'Products', icon: <FiBox />, adminOnly: true },
    { to: '/colours', label: 'Colours', icon: <FiDroplet />, adminOnly: true },
    { to: '/customers', label: 'Customers', icon: <FiUser />, adminOnly: true },
    { to: '/inventory', label: 'Inventory', icon: <FiLayers />, adminOnly: false },
    { to: '/orders', label: 'Orders', icon: <FiShoppingCart />, adminOnly: true },
];

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Change Password State
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const validatePassword = (pwd) => {
        if (pwd.length < 8) return "Min 8 characters";
        if (!/[a-z]/.test(pwd)) return "Must have lowercase";
        if (!/[A-Z]/.test(pwd)) return "Must have uppercase";
        if (!/\d/.test(pwd)) return "Must have a digit";
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) return "Must have special char";
        return null;
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });

        if (newPassword !== confirmPassword) {
            setMessage({ text: "Passwords don't match", type: 'error' });
            return;
        }

        const validationError = validatePassword(newPassword);
        if (validationError) {
            setMessage({ text: validationError, type: 'error' });
            return;
        }

        setLoading(true);
        try {
            await updatePassword(user.username, newPassword);
            setMessage({ text: 'Password updated successfully!', type: 'success' });
            setTimeout(() => {
                setShowPasswordModal(false);
                setNewPassword('');
                setConfirmPassword('');
                setMessage({ text: '', type: '' });
            }, 2000);
        } catch (err) {
            setMessage({ text: err.message || 'Failed to update password', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const initials = user?.username?.charAt(0).toUpperCase() || '?';

    // Filter nav items based on role
    const visibleNavItems = navItems.filter(
        (item) => !item.adminOnly || user?.role === 'Admin'
    );

    return (
        <div className="app-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2><img src="/images/butterfly-trends-logo.png" alt="" style={{ width: '32px', height: 'auto' }} /> Butterfly Trends</h2>
                    <p>Inventory Management Portal</p>
                </div>

                <nav className="sidebar-nav">
                    {visibleNavItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/'}
                            className={({ isActive }) =>
                                `nav-link${isActive ? ' active' : ''}`
                            }
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">{initials}</div>
                        <div className="user-details" style={{ flex: 1 }}>
                            <div className="user-name">{user?.name || user?.username}</div>
                            <div className="user-role">{user?.role}</div>
                        </div>
                        <button
                            className="btn-settings"
                            title="Change Password"
                            onClick={() => setShowPasswordModal(true)}
                            style={{
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                color: 'white',
                                padding: '6px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                display: 'flex'
                            }}
                        >
                            <FiSettings size={14} />
                        </button>
                    </div>
                    <button className="btn-logout" onClick={handleLogout}>
                        <FiLogOut size={16} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main */}
            <main className="main-content">
                <Outlet />
            </main>

            {/* Change Password Modal */}
            {showPasswordModal && (
                <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Change Password</h2>
                            <button className="modal-close" onClick={() => setShowPasswordModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleChangePassword}>
                            {message.text && (
                                <div className={`message-banner ${message.type}`} style={{
                                    padding: '10px',
                                    borderRadius: 'var(--radius-sm)',
                                    marginBottom: '15px',
                                    fontSize: '13px',
                                    background: message.type === 'error' ? '#FFF1F2' : '#F0FDF4',
                                    color: message.type === 'error' ? '#E11D48' : '#16A34A',
                                    border: `1px solid ${message.type === 'error' ? '#FECDD3' : '#BBF7D0'}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    {message.type === 'error' ? <FiAlertCircle /> : <FiLock />}
                                    {message.text}
                                </div>
                            )}
                            <div className="form-group">
                                <label htmlFor="new-password">New Password</label>
                                <input
                                    id="new-password"
                                    type="password"
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                                <small style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px', display: 'block' }}>
                                    Must include uppercase, lowercase, digit, and special char.
                                </small>
                            </div>
                            <div className="form-group">
                                <label htmlFor="confirm-password">Confirm Password</label>
                                <input
                                    id="confirm-password"
                                    type="password"
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-create" disabled={loading}>
                                {loading ? <span className="spinner" /> : 'Update Password'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
