import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../Login.css';
import { supabase } from '../components/supabaseClient';

const Register = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase.auth.signUp({
                email,
                password,
            });
            if (error) {
                setError(error.message);
            } else {
                setSuccess('Registration successful! Redirecting...');
                // Optional: wait a moment or redirect immediately
                setTimeout(() => {
                    navigate('/');
                }, 1500);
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
                <h2>Create Account</h2>
                <p>Sign up with your email and a password.</p>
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

                <div className="input-group">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        className="login-input"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>

                {error && <p style={{ color: '#fca5a5', marginTop: '0.5rem' }}>{error}</p>}
                {success && <p style={{ color: '#4ade80', marginTop: '0.5rem' }}>{success}</p>}

                <button type="submit" className="login-btn" disabled={loading}>
                    {loading ? 'Creating Account...' : 'Sign Up'}
                </button>
            </form>

            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                Already have an account?{' '}
                <Link to="/login" style={{ color: 'var(--primary)' }}>
                    Log in
                </Link>
            </p>
        </div>
    );
};

export default Register;

