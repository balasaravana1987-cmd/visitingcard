import React, { useState, useEffect } from 'react';
import { supabase } from '../components/supabaseClient';
import { Link } from 'react-router-dom';
import '../Login.css';

const MyAccount = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });
    const [updating, setUpdating] = useState(false);
    const [myCardSlug, setMyCardSlug] = useState(null);

    useEffect(() => {
        const getUserData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            // Fetch user's card slug to show preview link
            if (user) {
                const { data } = await supabase
                    .from('cards')
                    .select('slug')
                    .eq('user_id', user.id)
                    .single();
                if (data) {
                    setMyCardSlug(data.slug);
                }
            }
            setLoading(false);
        };
        getUserData();
    }, []);

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }
        if (password.length < 6) {
            setMessage({ type: 'error', text: 'Password should be at least 6 characters' });
            return;
        }

        setUpdating(true);
        setMessage({ type: '', text: '' });

        const { error } = await supabase.auth.updateUser({ password: password });

        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            setMessage({ type: 'success', text: 'Password updated successfully!' });
            setPassword('');
            setConfirmPassword('');
        }
        setUpdating(false);
    };

    if (loading) return <div className="login-card glass fade-in">Loading Profile...</div>;

    return (
        <div className="login-card glass fade-in" style={{ maxWidth: '600px' }}>
            <div className="login-header">
                <h2>My Account</h2>
                <p>Manage your settings and card</p>
            </div>

            <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#e2e8f0' }}>Profile Details</h3>
                <div className="input-group">
                    <label>Email Address</label>
                    <div style={{
                        padding: '0.8rem',
                        background: 'rgba(255,255,255,0.05)',
                        borderRadius: '8px',
                        color: '#cbd5e1'
                    }}>
                        {user?.email}
                    </div>
                </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#e2e8f0' }}>My Digital Card</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <Link
                        to="/dashboard"
                        className="login-btn"
                        style={{ flex: 1, textAlign: 'center', textDecoration: 'none', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid var(--primary)' }}
                    >
                        ✏️ Edit Card
                    </Link>
                    {myCardSlug ? (
                        <Link
                            to={`/card/${myCardSlug}`}
                            className="login-btn"
                            style={{ flex: 1, textAlign: 'center', textDecoration: 'none', background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', color: '#4ade80' }}
                        >
                            👁️ View Live Card
                        </Link>
                    ) : (
                        <Link
                            to="/dashboard"
                            className="login-btn"
                            style={{ flex: 1, textAlign: 'center', textDecoration: 'none', background: 'rgba(234, 179, 8, 0.2)', border: '1px solid #eab308', color: '#facc15' }}
                        >
                            ➕ Create Card
                        </Link>
                    )}
                </div>
            </div>

            <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#e2e8f0' }}>Change Password</h3>
                <form onSubmit={handlePasswordUpdate}>
                    <div className="input-group">
                        <label>New Password</label>
                        <input
                            className="login-input"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="New password"
                        />
                    </div>
                    <div className="input-group">
                        <label>Confirm New Password</label>
                        <input
                            className="login-input"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                        />
                    </div>

                    {message.text && (
                        <p style={{
                            marginBottom: '1rem',
                            color: message.type === 'error' ? '#fca5a5' : '#4ade80',
                            fontSize: '0.9rem'
                        }}>
                            {message.text}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={updating || !password}
                    >
                        {updating ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default MyAccount;
