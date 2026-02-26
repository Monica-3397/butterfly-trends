import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProducts, getColours, getInventory } from '../services/api';
import {
    FiBox,
    FiDroplet,
    FiLayers,
    FiShoppingCart,
    FiTrendingUp,
    FiTrendingDown,
    FiClock,
    FiChevronLeft,
    FiChevronRight
} from 'react-icons/fi';

const quickActions = [
    { to: '/products', label: 'Products', desc: 'Manage catalogue', icon: <FiBox /> },
    { to: '/colours', label: 'Colours', desc: 'Colour options', icon: <FiDroplet /> },
    { to: '/inventory', label: 'Inventory', desc: 'Track stock levels', icon: <FiLayers /> },
    // { to: '/orders', label: 'Orders', desc: 'View & create orders', icon: <FiShoppingCart /> },
];

const recentOrders = [
    { id: 'ORD-0091', product: 'Classic Tee', qty: 24, status: 'Shipped', statusClass: 'badge-green', date: '21 Feb 2026' },
    { id: 'ORD-0090', product: 'Hoodie Deluxe', qty: 6, status: 'Processing', statusClass: 'badge-purple', date: '20 Feb 2026' },
    { id: 'ORD-0089', product: 'Slim Joggers', qty: 12, status: 'Pending', statusClass: 'badge-yellow', date: '20 Feb 2026' },
    { id: 'ORD-0088', product: 'Varsity Jacket', qty: 4, status: 'Pending', statusClass: 'badge-yellow', date: '19 Feb 2026' },
    { id: 'ORD-0087', product: 'Polo Shirt', qty: 30, status: 'Shipped', statusClass: 'badge-green', date: '18 Feb 2026' },
];

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
}

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ products: 0, colours: 0, stock: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            try {
                const [pRes, cRes, iRes] = await Promise.all([
                    getProducts(),
                    getColours(),
                    getInventory()
                ]);

                const totalProducts = pRes.products?.length || 0;
                const totalColours = cRes.colours?.length || 0;
                const totalStock = iRes.inventory?.reduce((acc, item) => acc + (item.quantity || 0), 0) || 0;

                setStats({
                    products: totalProducts,
                    colours: totalColours,
                    stock: totalStock
                });
            } catch (error) {
                console.error("Dashboard Fetch Error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const kpiCards = [
        {
            label: 'Total Products',
            value: loading ? '...' : stats.products.toLocaleString(),
            icon: <FiBox />,
            iconClass: 'purple',
            badge: '+3 this month',
            badgeClass: 'up',
        },
        {
            label: 'Colour Options',
            value: loading ? '...' : stats.colours.toLocaleString(),
            icon: <FiDroplet />,
            iconClass: 'teal',
            badge: '+2 this month',
            badgeClass: 'up',
        },
        // {
        //     label: 'Units in Stock',
        //     value: loading ? '...' : stats.stock.toLocaleString(),
        //     icon: <FiLayers />,
        //     iconClass: 'green',
        //     badge: '−85 vs last month',
        //     badgeClass: 'down',
        // },
        // {
        //     label: 'Pending Orders',
        //     value: '7',
        //     icon: <FiShoppingCart />,
        //     iconClass: 'coral',
        //     badge: '+7 this week',
        //     badgeClass: 'up',
        // },
    ];

    return (
        <>
            {/* Welcome Banner */}
            <div className="dashboard-greeting">
                <div className="greeting-content">
                    <h2>👋 {getGreeting()}, {user?.username || 'there'}!</h2>
                    <p>Welcome back to your Butterfly Trends management portal.</p>
                    <p className="greeting-time">
                        You&apos;re signed in as <strong>{user?.role}</strong> · {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
                {kpiCards.map((kpi) => (
                    <div className="kpi-card" key={kpi.label}>
                        <div className="kpi-header">
                            <div className={`kpi-icon ${kpi.iconClass}`}>{kpi.icon}</div>
                            <span className={`kpi-badge ${kpi.badgeClass}`}>
                                {kpi.badgeClass === 'up'
                                    ? <FiTrendingUp size={11} />
                                    : <FiTrendingDown size={11} />}
                                {kpi.badge}
                            </span>
                        </div>
                        <div>
                            <div className="kpi-value">{kpi.value}</div>
                            <div className="kpi-label">{kpi.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Orders */}
            {/* <div className="section-title">
                <FiClock size={16} /> Recent Orders <span>Last 5 orders</span>
            </div> */}
            {/* <div className="table-wrapper" style={{ marginBottom: 28 }}>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Product</th>
                            <th>Qty</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentOrders.map((o) => (
                            <tr key={o.id}>
                                <td className="cell-id">{o.id}</td>
                                <td className="cell-name">{o.product}</td>
                                <td>{o.qty}</td>
                                <td><span className={`badge ${o.statusClass}`}>{o.status}</span></td>
                                <td className="cell-date">{o.date}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div> */}

            {/* Quick Actions */}
            <div className="section-title">
                Quick Actions
            </div>
            <div className="quick-actions-grid">
                {quickActions.map((action) => (
                    <Link to={action.to} key={action.to} className="quick-action-card">
                        <div className="qa-icon">{action.icon}</div>
                        <div>
                            <h3>{action.label}</h3>
                            <p>{action.desc}</p>
                        </div>
                    </Link>
                ))}
            </div>
        </>
    );
}
