import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    FiHome,
    FiBox,
    FiDroplet,
    FiLayers,
    FiShoppingCart,
    FiLogOut,
} from 'react-icons/fi';

const navItems = [
    { to: '/', label: 'Dashboard', icon: <FiHome />, adminOnly: false },
    { to: '/products', label: 'Products', icon: <FiBox />, adminOnly: false },
    { to: '/colours', label: 'Colours', icon: <FiDroplet />, adminOnly: false },
    { to: '/inventory', label: 'Inventory', icon: <FiLayers />, adminOnly: false },
    // { to: '/orders', label: 'Orders', icon: <FiShoppingCart />, adminOnly: false },
];

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const initials = user?.username?.charAt(0).toUpperCase() || '?';

    // Filter nav items based on role
    const visibleNavItems = navItems.filter(
        (item) => !item.adminOnly || user?.role === 'admin'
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
                        <div className="user-details">
                            <div className="user-name">{user?.name || user?.username}</div>
                            <div className="user-role">{user?.role}</div>
                        </div>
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
        </div>
    );
}
