import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updatePassword } from '../services/api';
import { FiX, FiLock, FiAlertCircle } from 'react-icons/fi';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    // Forgot Password State
    const [showResetModal, setShowResetModal] = useState(false);
    const [resetUsername, setResetUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [resetLoading, setResetLoading] = useState(false);
    const [resetMessage, setResetMessage] = useState({ text: '', type: '' });

    const validatePassword = (pwd) => {
        if (pwd.length < 8) return "Min 8 characters";
        if (!/[a-z]/.test(pwd)) return "Must have lowercase";
        if (!/[A-Z]/.test(pwd)) return "Must have uppercase";
        if (!/\d/.test(pwd)) return "Must have a digit";
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) return "Must have special char";
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await login(username, password);
            if (result.success) {
                navigate('/', { replace: true });
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('An error occurred during login');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setResetMessage({ text: '', type: '' });

        const validationError = validatePassword(newPassword);
        if (validationError) {
            setResetMessage({ text: validationError, type: 'error' });
            return;
        }

        setResetLoading(true);
        try {
            await updatePassword(resetUsername, newPassword);
            setResetMessage({ text: 'Password reset successfully!', type: 'success' });
            setTimeout(() => {
                setShowResetModal(false);
                setResetUsername('');
                setNewPassword('');
                setResetMessage({ text: '', type: '' });
            }, 2000);
        } catch (err) {
            setResetMessage({ text: err.message || 'Failed to reset password', type: 'error' });
        } finally {
            setResetLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-card">
                <div className="login-logo">
                    <img src="/images/butterfly-trends-logo.png" alt="Butterfly Trends" />
                    <p>Sign in to your account</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Sign In'}
                    </button>

                    <button
                        type="button"
                        className="btn-forgot-password"
                        onClick={() => setShowResetModal(true)}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--purple-600)',
                            fontSize: '13px',
                            fontWeight: '500',
                            marginTop: '16px',
                            cursor: 'pointer',
                            display: 'block',
                            width: '100%',
                            textAlign: 'center'
                        }}
                    >
                        Forgot Password?
                    </button>
                </form>
            </div>

            {/* Reset Password Modal */}
            {showResetModal && (
                <div className="modal-overlay" onClick={() => setShowResetModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Reset Password</h2>
                            <button className="modal-close" onClick={() => setShowResetModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleResetPassword}>
                            {resetMessage.text && (
                                <div className={`message-banner ${resetMessage.type}`} style={{
                                    padding: '10px',
                                    borderRadius: 'var(--radius-sm)',
                                    marginBottom: '15px',
                                    fontSize: '13px',
                                    background: resetMessage.type === 'error' ? '#FFF1F2' : '#F0FDF4',
                                    color: resetMessage.type === 'error' ? '#E11D48' : '#16A34A',
                                    border: `1px solid ${resetMessage.type === 'error' ? '#FECDD3' : '#BBF7D0'}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    {resetMessage.type === 'error' ? <FiAlertCircle /> : <FiLock />}
                                    {resetMessage.text}
                                </div>
                            )}
                            <div className="form-group">
                                <label htmlFor="reset-username">Username</label>
                                <input
                                    id="reset-username"
                                    type="text"
                                    placeholder="Enter your username"
                                    value={resetUsername}
                                    onChange={(e) => setResetUsername(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="new-password">New Password</label>
                                <input
                                    id="new-password"
                                    type="password"
                                    placeholder="8+ chars (A, a, 1, !)"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                                <small style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px', display: 'block' }}>
                                    Must include uppercase, lowercase, digit, and special char.
                                </small>
                            </div>
                            <button type="submit" className="btn btn-create" disabled={resetLoading}>
                                {resetLoading ? <span className="spinner" /> : 'Reset Password'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
