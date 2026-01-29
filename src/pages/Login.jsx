import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../Login.css';
import { supabase } from '../components/supabaseClient';

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });
            if (error) {
                setError(error.message);
            } else {
                // logged in successfully – redirect to home
                navigate('/');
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
                <h2>Welcome Back</h2>
                <p>Please enter your details to sign in.</p>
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

                <div className="input-group">
                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        className="login-input"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {error && <p style={{ color: '#fca5a5', marginTop: '0.5rem' }}>{error}</p>}

                <button type="submit" className="login-btn" disabled={loading}>
                    {loading ? 'Signing In...' : 'Sign In'}
                </button>
            </form>

            <Link to="/forgot-password" className="forgot-password">
                Forgot Password?
            </Link>
            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                Don&apos;t have an account?{' '}
                <Link to="/register" style={{ color: 'var(--primary)' }}>
                    Sign up
                </Link>
            </p>
        </div>
    );
};

export default Login;
