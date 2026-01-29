import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../components/supabaseClient';
import { CATEGORIES } from '../components/constants';
import '../Login.css';

const Home = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    // Debounce search for suggestions
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchTerm.length < 2) {
                setSuggestions([]);
                return;
            }

            // 1. Match Categories locally
            const matchedCategories = CATEGORIES.filter(c =>
                c.toLowerCase().includes(searchTerm.toLowerCase())
            ).map(c => ({ type: 'category', value: c, label: `Category: ${c}` }));

            // 2. Match Name/Company from DB
            const { data, error } = await supabase
                .from('cards')
                .select('full_name, company')
                .or(`full_name.ilike.%${searchTerm}%,company.ilike.%${searchTerm}%`)
                .limit(5);

            if (error) {
                console.error(error);
                setSuggestions(matchedCategories);
                return;
            }

            const matchedCards = data.flatMap(card => {
                const results = [];
                if (card.full_name && card.full_name.toLowerCase().includes(searchTerm.toLowerCase())) {
                    results.push({ type: 'name', value: card.full_name, label: card.full_name });
                }
                if (card.company && card.company.toLowerCase().includes(searchTerm.toLowerCase())) {
                    // Avoid duplicates if multiple people work at same company
                    if (!results.find(r => r.type === 'company' && r.value === card.company)) {
                        results.push({ type: 'company', value: card.company, label: `Works at ${card.company}` });
                    }
                }
                return results;
            });

            // Simple deduplication
            const uniqueCardMatches = [];
            const seen = new Set();
            matchedCards.forEach(item => {
                const key = item.type + item.value;
                if (!seen.has(key)) {
                    seen.add(key);
                    uniqueCardMatches.push(item);
                }
            });

            setSuggestions([...matchedCategories, ...uniqueCardMatches]);

        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleSearch = (e) => {
        e.preventDefault();
        // Default to general search if no specific suggestion selected
        if (searchTerm.trim()) {
            navigate(`/cards?q=${encodeURIComponent(searchTerm)}`);
        }
    };

    const handleSuggestionClick = (suggestion) => {
        if (suggestion.type === 'category') {
            navigate(`/cards?category=${encodeURIComponent(suggestion.value)}`);
        } else if (suggestion.type === 'name') {
            navigate(`/cards?full_name=${encodeURIComponent(suggestion.value)}`);
        } else if (suggestion.type === 'company') {
            navigate(`/cards?company=${encodeURIComponent(suggestion.value)}`);
        }
    };

    return (
        <div className="fade-in" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
            maxWidth: '1000px',
            margin: '0 auto',
            padding: '2rem 1rem'
        }}>

            {/* Hero Section */}
            <div style={{ textAlign: 'center', marginBottom: '3rem', maxWidth: '600px' }}>
                <h1 style={{
                    fontSize: '2.5rem',
                    marginBottom: '1rem',
                    background: 'linear-gradient(135deg, #fdba74 0%, #fd6500 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 800
                }}>
                    Find Your Contact
                </h1>
                <p style={{ color: '#cbd5e1', fontSize: '1.1rem' }}>
                    Search for businesses, professionals, and services near you.
                </p>
            </div>

            {/* Search Bar */}
            <div style={{ position: 'relative', width: '100%', maxWidth: '500px', marginBottom: '4rem', zIndex: 10 }}>
                <form onSubmit={handleSearch}>
                    <input
                        type="text"
                        className="glass"
                        placeholder="Search name, company, or category..."
                        style={{
                            width: '100%',
                            padding: '1rem 1.5rem',
                            fontSize: '1.1rem',
                            borderRadius: '50px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(15, 23, 42, 0.6)',
                            color: '#fff',
                            outline: 'none',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                        }}
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                    />
                </form>

                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                    <div className="glass" style={{
                        position: 'absolute',
                        top: '110%',
                        left: 0,
                        right: 0,
                        borderRadius: '16px',
                        background: 'rgba(30, 41, 59, 0.95)',
                        overflow: 'hidden',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        {suggestions.map((s, idx) => (
                            <div
                                key={idx}
                                onClick={() => handleSuggestionClick(s)}
                                style={{
                                    padding: '0.8rem 1.2rem',
                                    cursor: 'pointer',
                                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    color: '#e2e8f0'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                                    {s.type === 'category' ? '🏷️' : s.type === 'company' ? '🏢' : '👤'}
                                </span>
                                <span>{s.label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div style={{ width: '100%' }}>
                <h3 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#94a3b8', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
                    Browse Categories
                </h3>
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    justifyContent: 'center'
                }}>
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => navigate(`/cards?category=${encodeURIComponent(cat)}`)}
                            className="glass"
                            style={{
                                padding: '0.6rem 1.2rem',
                                borderRadius: '12px',
                                border: '1px solid rgba(255,255,255,0.05)',
                                background: 'rgba(255,255,255,0.03)',
                                color: '#e2e8f0',
                                fontSize: '0.95rem',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(253, 101, 0, 0.2)';
                                e.currentTarget.style.borderColor = 'var(--primary)';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                e.currentTarget.style.transform = 'translateY(0)';
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Login Action */}
            <div style={{ marginTop: '4rem', textAlign: 'center' }}>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>Are you a professional?</p>
                <button
                    onClick={() => navigate('/login')}
                    className="login-btn"
                    style={{
                        maxWidth: '200px',
                        background: 'transparent',
                        border: '1px solid var(--primary)',
                        color: 'var(--primary)'
                    }}
                >
                    Create Your Card
                </button>
            </div>

        </div>
    );
};

export default Home;
