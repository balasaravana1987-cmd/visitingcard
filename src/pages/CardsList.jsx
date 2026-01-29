import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../components/supabaseClient';
import { CATEGORIES } from '../components/constants';
import '../Login.css';

const CardsList = () => {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchParams] = useSearchParams();
    const [filters, setFilters] = useState({
        full_name: searchParams.get('full_name') || '',
        title: searchParams.get('title') || '',
        company: searchParams.get('company') || '',
        phone: searchParams.get('phone') || '',
        email: searchParams.get('email') || '',
        category: searchParams.get('category') || '',
        q: searchParams.get('q') || ''
    });

    useEffect(() => {
        fetchCards();
    }, []);

    const fetchCards = async () => {
        setLoading(true);
        // Fetching essential fields primarily
        const { data, error } = await supabase
            .from('cards')
            .select('*');

        if (error) {
            console.error(error);
            setError('Could not fetch cards.');
        } else {
            setCards(data || []);
        }
        setLoading(false);
    };

    const filteredCards = useMemo(() => {
        return cards.filter(card => {
            // General query search (matches multiple fields)
            const q = filters.q.toLowerCase();
            const matchesQuery = !q || (
                (card.full_name || '').toLowerCase().includes(q) ||
                (card.company || '').toLowerCase().includes(q) ||
                (card.title || '').toLowerCase().includes(q) ||
                (card.category || '').toLowerCase().includes(q) ||
                (card.bio || '').toLowerCase().includes(q)
            );

            return (
                matchesQuery &&
                (card.full_name || '').toLowerCase().includes(filters.full_name.toLowerCase()) &&
                (card.title || '').toLowerCase().includes(filters.title.toLowerCase()) &&
                (card.company || '').toLowerCase().includes(filters.company.toLowerCase()) &&
                (card.phone || '').toLowerCase().includes(filters.phone.toLowerCase()) &&
                (card.email || '').toLowerCase().includes(filters.email.toLowerCase()) &&
                (card.category || '').toLowerCase().includes(filters.category.toLowerCase())
            );
        });
    }, [cards, filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    if (loading) {
        return <div className="login-card glass fade-in" style={{ textAlign: 'center' }}>Loading Cards...</div>;
    }

    return (
        <div style={{ padding: '2rem', width: '100%', maxWidth: '1200px' }} className="fade-in">
            <div className="login-header" style={{ marginBottom: '2rem', textAlign: 'center' }}>
                <h2>Explore Cards</h2>
                <p>Find people and businesses.</p>
            </div>

            {/* Active Search Query Display */}
            {filters.q && (
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <p style={{ color: '#cbd5e1' }}>
                        Results for <strong style={{ color: '#fff' }}>"{filters.q}"</strong>
                        <button
                            onClick={() => setFilters(prev => ({ ...prev, q: '' }))}
                            style={{ marginLeft: '1rem', color: 'var(--primary)', fontSize: '0.9rem', textDecoration: 'underline' }}
                        >
                            Clear
                        </button>
                    </p>
                </div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '2rem',
                padding: '1rem',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '16px',
                border: '1px solid rgba(255,255,255,0.05)'
            }}>
                <div className="input-group">
                    <label htmlFor="full_name_filter">Name</label>
                    <input
                        id="full_name_filter"
                        name="full_name"
                        className="login-input"
                        value={filters.full_name}
                        onChange={handleFilterChange}
                        placeholder="Search Name..."
                    />
                </div>
                <div className="input-group">
                    <label htmlFor="title_filter">Title</label>
                    <input
                        id="title_filter"
                        name="title"
                        className="login-input"
                        value={filters.title}
                        onChange={handleFilterChange}
                        placeholder="Search Title..."
                    />
                </div>
                <div className="input-group">
                    <label htmlFor="company_filter">Company</label>
                    <input
                        id="company_filter"
                        name="company"
                        className="login-input"
                        value={filters.company}
                        onChange={handleFilterChange}
                        placeholder="Search Company..."
                    />
                </div>
                <div className="input-group">
                    <label htmlFor="category_filter">Category</label>
                    <input
                        id="category_filter"
                        name="category"
                        className="login-input"
                        value={filters.category}
                        onChange={handleFilterChange}
                        placeholder="Search Category..."
                    />
                </div>
                <div className="input-group">
                    <label htmlFor="phone_filter">Phone</label>
                    <input
                        id="phone_filter"
                        name="phone"
                        className="login-input"
                        value={filters.phone}
                        onChange={handleFilterChange}
                        placeholder="Search Phone..."
                    />
                </div>
                <div className="input-group">
                    <label htmlFor="email_filter">Email</label>
                    <input
                        id="email_filter"
                        name="email"
                        className="login-input"
                        value={filters.email}
                        onChange={handleFilterChange}
                        placeholder="Search Email..."
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button
                        onClick={() => setFilters({ full_name: '', title: '', company: '', phone: '', email: '', category: '', q: '' })}
                        className="login-btn"
                        style={{ padding: '0.75rem', fontSize: '0.9rem', background: 'rgba(255,255,255,0.1)' }}
                    >
                        Reset Filters
                    </button>
                </div>
            </div>

            {error && <p style={{ color: '#fca5a5', textAlign: 'center' }}>{error}</p>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {filteredCards.length > 0 ? (
                    filteredCards.map((card) => (
                        <Link
                            to={`/card/${card.slug}`}
                            key={card.id}
                            style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                            <div
                                className="glass"
                                style={{
                                    padding: '1.5rem',
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'transform 0.2s',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                    {card.photo_url ? (
                                        <img
                                            src={card.photo_url}
                                            alt={card.full_name}
                                            style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span style={{ fontSize: '1.2rem' }}>{(card.full_name || '?')[0].toUpperCase()}</span>
                                        </div>
                                    )}
                                    <div style={{ overflow: 'hidden' }}>
                                        <h3 style={{ margin: 0, fontSize: '1.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {card.full_name || 'Unnamed'}
                                        </h3>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#cbd5e1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {card.title || 'No Title'}
                                        </p>
                                    </div>
                                </div>

                                <div style={{ fontSize: '0.9rem', color: '#94a3b8', flex: 1 }}>
                                    {card.company && <p style={{ marginBottom: '0.4rem' }}>🏢 {card.company}</p>}
                                    {card.category && <p style={{ marginBottom: '0.4rem', color: 'var(--primary)', fontWeight: 500 }}>🏷️ {card.category}</p>}
                                    {card.email && <p style={{ marginBottom: '0.4rem' }}>✉️ {card.email}</p>}
                                    {card.phone && <p>📞 {card.phone}</p>}
                                </div>

                                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>View Full Card &rarr;</span>
                                </div>
                            </div>
                        </Link>
                    ))
                ) : (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                        No cards found matching your filters.
                    </div>
                )}
            </div>
        </div>
    );
};

export default CardsList;
