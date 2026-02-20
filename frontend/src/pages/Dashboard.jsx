import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiBox, FiDroplet, FiLayers, FiShoppingCart } from 'react-icons/fi';

const quickActions = [
    { to: '/products', label: 'Products', desc: 'Add new products', icon: <FiBox /> },
    { to: '/colours', label: 'Colours', desc: 'Manage colour options', icon: <FiDroplet /> },
    { to: '/inventory', label: 'Inventory', desc: 'Track stock levels', icon: <FiLayers /> },
    { to: '/orders', label: 'Orders', desc: 'Create new orders', icon: <FiShoppingCart /> },
];

export default function Dashboard() {
    const { user } = useAuth();

    return (
        <>
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Welcome back! Here's an overview of your management tools.</p>
            </div>

            <div className="dashboard-greeting">
                <h2>👋 Hello, {user?.username}!</h2>
                <p>You are signed in as <strong>{user?.role}</strong>. Use the quick actions below or the sidebar to get started.</p>
            </div>

            <div className="stats-grid">
                {quickActions.map((action) => (
                    <Link to={action.to} key={action.to} className="stat-card">
                        <div className="stat-icon">{action.icon}</div>
                        <h3>{action.label}</h3>
                        <p>{action.desc}</p>
                    </Link>
                ))}
            </div>
        </>
    );
}
