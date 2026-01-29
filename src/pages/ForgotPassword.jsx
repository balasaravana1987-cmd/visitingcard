import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../Login.css';
import { supabase } from '../components/supabaseClient';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/login',
            });
            if (error) {
                setError(error.message);
            } else {
                setSuccess('If that email exists, a reset link has been sent.');
            }
        } catch (err) {
            setError('Unexpected error, please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-card glass fade-in">
            <div className="login-header">
                <h2>Reset Password</h2>
                <p>Enter your email and we&apos;ll send you a reset link.</p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        className="login-input"
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                {error && <p style={{ color: '#fca5a5', marginTop: '0.5rem' }}>{error}</p>}
                {success && <p style={{ color: '#4ade80', marginTop: '0.5rem' }}>{success}</p>}

                <button type="submit" className="login-btn" disabled={loading}>
                    {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
            </form>

            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                Remembered your password?{' '}
                <Link to="/login" style={{ color: 'var(--primary)' }}>
                    Back to login
                </Link>
            </p>
        </div>
    );
};

export default ForgotPassword;

