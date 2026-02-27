import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updatePassword, signupUser } from '../services/api';
import { FiX, FiLock, FiAlertCircle, FiUser, FiMail, FiShield } from 'react-icons/fi';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    // Sign up specific fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('Manager');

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

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');

        if (!isLogin) {
            if (password !== confirmPassword) {
                setError("Passwords don't match");
                return;
            }
            const pwdErr = validatePassword(password);
            if (pwdErr) {
                setError(pwdErr);
                return;
            }
        }

        setLoading(true);
        try {
            if (isLogin) {
                const result = await login(username, password);
                if (result.success) {
                    navigate('/', { replace: true });
                } else {
                    setError(result.message);
                }
            } else {
                await signupUser({
                    name,
                    email,
                    username,
                    password,
                    role
                });
                // After signup, try to login automatically
                const result = await login(username, password);
                if (result.success) {
                    navigate('/', { replace: true });
                } else {
                    setIsLogin(true);
                    setError('Account created! Please sign in.');
                }
            }
        } catch (err) {
            setError(err.message || 'An error occurred');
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
            <div className={`login-card ${!isLogin ? 'signup-mode' : ''}`}>
                <div className="login-logo">
                    <img src="/images/butterfly-trends-logo.png" alt="Butterfly Trends" />
                    <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p>{isLogin ? 'Sign in to continue to the portal' : 'Join our inventory management system'}</p>
                </div>

                {error && (
                    <div className="error-message">
                        <FiAlertCircle /> {error}
                    </div>
                )}

                <form onSubmit={handleAuth}>
                    {!isLogin && (
                        <>
                            <div className="form-group">
                                <label>Full Name</label>
                                <div className="input-with-icon">
                                    <FiUser />
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email Address</label>
                                <div className="input-with-icon">
                                    <FiMail />
                                    <input
                                        type="email"
                                        placeholder="email@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="form-group">
                        <label>Username</label>
                        <div className="input-with-icon">
                            <FiUser />
                            <input
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <div className="input-with-icon">
                            <FiLock />
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {!isLogin && (
                        <>
                            <div className="form-group">
                                <label>Confirm Password</label>
                                <div className="input-with-icon">
                                    <FiLock />
                                    <input
                                        type="password"
                                        placeholder="Repeat password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <div className="role-selector">
                                    <label className={`role-chip ${role === 'Manager' ? 'active' : ''}`}>
                                        <input
                                            type="radio"
                                            name="role"
                                            value="Manager"
                                            checked={role === 'Manager'}
                                            onChange={(e) => setRole(e.target.value)}
                                        />
                                        Manager
                                    </label>
                                    <label className={`role-chip ${role === 'Admin' ? 'active' : ''}`}>
                                        <input
                                            type="radio"
                                            name="role"
                                            value="Admin"
                                            checked={role === 'Admin'}
                                            onChange={(e) => setRole(e.target.value)}
                                        />
                                        Admin
                                    </label>
                                </div>
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : (isLogin ? 'Sign In' : 'Sign Up')}
                    </button>

                    {isLogin && (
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
                    )}
                </form>

                <div className="auth-footer">
                    <p>
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                        <button
                            type="button"
                            className="btn-toggle-auth"
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setError('');
                            }}
                        >
                            {isLogin ? 'Sign Up' : 'Sign In'}
                        </button>
                    </p>
                </div>
            </div>

            {/* Reset Modal */}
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
                                <div className={`message-banner ${resetMessage.type}`}>
                                    {resetMessage.type === 'error' ? <FiAlertCircle /> : <FiShield />}
                                    {resetMessage.text}
                                </div>
                            )}
                            <div className="form-group">
                                <label>Username</label>
                                <input
                                    type="text"
                                    placeholder="Enter your username"
                                    value={resetUsername}
                                    onChange={(e) => setResetUsername(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>New Password</label>
                                <input
                                    type="password"
                                    placeholder="8+ chars (A, a, 1, !)"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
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
