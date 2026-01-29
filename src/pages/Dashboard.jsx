import React, { useEffect, useState } from 'react';
import '../Login.css';
import { supabase } from '../components/supabaseClient';

const emptyCard = {
  full_name: '',
  title: '',
  company: '',
  bio: '',
  phone: '',
  email: '',
  website: '',
  address: '',
  city: '',
  state: '',
  country: 'India',
  whatsapp_number: '',
  whatsapp_message: 'Hi, I got your digital visiting card.',
  upi_id: '',
  gst_number: '',
  slug: '',
  language: 'en',
  instagram: '',
  linkedin: '',
  plan: 'free',
  view_count: 0,
  photo_url: '',
  category: '',
};

import { CATEGORIES } from '../components/constants';

const Dashboard = () => {
  const [card, setCard] = useState(emptyCard);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const load = async () => {
      setError('');
      setSuccess('');
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        setError('You must be logged in to edit your card.');
        setLoading(false);
        return;
      }
      setUser(userData.user);

      const { data, error: cardError } = await supabase
        .from('cards')
        .select('*')
        .eq('user_id', userData.user.id)
        .single()
        .maybeSingle();

      if (cardError && cardError.code !== 'PGRST116') {
        setError('Could not load card details. Make sure the "cards" table exists in Supabase.');
      }

      if (data) {
        setCard({
          ...emptyCard,
          ...data,
        });
      }

      setLoading(false);
    };

    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCard((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const generateSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess('');
    setSaving(true);

    const slug = card.slug || generateSlug(card.full_name || user.email.split('@')[0]);

    const payload = {
      ...card,
      slug,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    };

    try {
      // Upsert by primary key (id). First save inserts; later saves update using id in state.
      const { data: saved, error: upsertError } = await supabase
        .from('cards')
        .upsert(payload)
        .select()
        .single();

      if (upsertError) {
        setError(upsertError.message);
      } else {
        setCard((prev) => ({ ...prev, ...saved, slug }));
        setSuccess('Card saved successfully.');
      }
    } catch (err) {
      setError('Unexpected error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const publicUrl = card.slug
    ? `${window.location.origin}/card/${encodeURIComponent(card.slug)}`
    : '';

  const qrUrl = publicUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
      publicUrl,
    )}`
    : '';

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  if (loading) {
    return <div className="login-card glass fade-in">Loading your card...</div>;
  }

  return (
    <div className="login-card glass fade-in" style={{ maxWidth: '720px' }}>
      <div className="login-header">
        <h2>Your Digital Visiting Card</h2>
        <p>Fill in your details and share your smart card link.</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
          Total views (analytics stub): <strong>{card.view_count ?? 0}</strong>
        </p>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <form onSubmit={handleSave} style={{ flex: '1 1 320px' }}>
          <div className="input-group">
            <label htmlFor="full_name">Full Name</label>
            <input
              id="full_name"
              name="full_name"
              className="login-input"
              value={card.full_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="title">Title / Role</label>
            <input
              id="title"
              name="title"
              className="login-input"
              value={card.title}
              onChange={handleChange}
              placeholder="Founder, Designer, Real Estate Agent..."
            />
          </div>

          <div className="input-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              className="login-input"
              value={card.category}
              onChange={handleChange}
            >
              <option value="">Select a Category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="company">Company / Brand</label>
            <input
              id="company"
              name="company"
              className="login-input"
              value={card.company}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label htmlFor="bio">Short Bio</label>
            <textarea
              id="bio"
              name="bio"
              className="login-input"
              style={{ minHeight: '80px', resize: 'vertical' }}
              value={card.bio}
              onChange={handleChange}
              placeholder="Write a 1–2 line intro in English or Hindi."
            />
          </div>

          <div className="input-group">
            <label htmlFor="photo_url">Photo URL (logo or profile)</label>
            <input
              id="photo_url"
              name="photo_url"
              className="login-input"
              value={card.photo_url}
              onChange={handleChange}
              placeholder="https://example.com/your-photo.jpg"
            />
            {card.photo_url && (
              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img
                  src={card.photo_url}
                  alt="Preview"
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '999px',
                    objectFit: 'cover',
                    border: '2px solid rgba(148,163,184,0.6)',
                  }}
                />
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Preview of your card photo.</p>
              </div>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              className="login-input"
              value={card.phone}
              onChange={handleChange}
              placeholder="+91XXXXXXXXXX"
            />
          </div>

          <div className="input-group">
            <label htmlFor="whatsapp_number">WhatsApp Number</label>
            <input
              id="whatsapp_number"
              name="whatsapp_number"
              className="login-input"
              value={card.whatsapp_number}
              onChange={handleChange}
              placeholder="+91XXXXXXXXXX"
            />
          </div>

          <div className="input-group">
            <label htmlFor="whatsapp_message">Default WhatsApp Message</label>
            <input
              id="whatsapp_message"
              name="whatsapp_message"
              className="login-input"
              value={card.whatsapp_message}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="login-input"
              value={card.email}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              className="login-input"
              value={card.website}
              onChange={handleChange}
              placeholder="https://"
            />
          </div>

          <div className="input-group">
            <label htmlFor="address">Address / Google Maps Location</label>
            <input
              id="address"
              name="address"
              className="login-input"
              value={card.address}
              onChange={handleChange}
              placeholder="Shop, street, area..."
            />
          </div>

          <div className="input-group">
            <label htmlFor="city">City</label>
            <input
              id="city"
              name="city"
              className="login-input"
              value={card.city}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label htmlFor="state">State</label>
            <input
              id="state"
              name="state"
              className="login-input"
              value={card.state}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label htmlFor="gst_number">GST Number (optional)</label>
            <input
              id="gst_number"
              name="gst_number"
              className="login-input"
              value={card.gst_number}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label htmlFor="upi_id">UPI ID (GPay / PhonePe)</label>
            <input
              id="upi_id"
              name="upi_id"
              className="login-input"
              value={card.upi_id}
              onChange={handleChange}
              placeholder="name@upi"
            />
          </div>

          <div className="input-group">
            <label htmlFor="instagram">Instagram Link</label>
            <input
              id="instagram"
              name="instagram"
              className="login-input"
              value={card.instagram}
              onChange={handleChange}
              placeholder="https://instagram.com/username"
            />
          </div>

          <div className="input-group">
            <label htmlFor="linkedin">LinkedIn Link</label>
            <input
              id="linkedin"
              name="linkedin"
              className="login-input"
              value={card.linkedin}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/username"
            />
          </div>

          <div className="input-group">
            <label htmlFor="language">Language</label>
            <select
              id="language"
              name="language"
              className="login-input"
              value={card.language}
              onChange={handleChange}
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="plan">Plan</label>
            <select
              id="plan"
              name="plan"
              className="login-input"
              value={card.plan || 'free'}
              onChange={handleChange}
            >
              <option value="free">Free (watermark, basic card)</option>
              <option value="premium">Premium (no watermark, analytics, NFC-ready)</option>
            </select>
            <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#94a3b8' }}>
              Pricing idea: Free, then ₹99–₹499/year for premium with custom domain and detailed analytics.
            </p>
          </div>

          <div className="input-group">
            <label htmlFor="slug">
              Card Link (slug) – this will be used in your URL
            </label>
            <input
              id="slug"
              name="slug"
              className="login-input"
              value={card.slug}
              onChange={(e) => setCard((prev) => ({ ...prev, slug: generateSlug(e.target.value) }))}
              placeholder="your-name"
            />
            {publicUrl && (
              <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
                Your public link:{' '}
                <a href={publicUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>
                  {publicUrl}
                </a>
              </p>
            )}
          </div>

          {error && <p style={{ color: '#fca5a5', marginTop: '0.75rem' }}>{error}</p>}
          {success && <p style={{ color: '#4ade80', marginTop: '0.75rem' }}>{success}</p>}

          <button type="submit" className="login-btn" disabled={saving}>
            {saving ? 'Saving...' : 'Save Card'}
          </button>
        </form>

        <div
          style={{
            flex: '1 1 260px',
            marginTop: '0.75rem',
            borderRadius: '16px',
            border: '1px dashed rgba(148,163,184,0.6)',
            padding: '1rem',
            background: 'rgba(15,23,42,0.4)',
          }}
        >
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.75rem' }}>
            Live preview
          </p>
          <div
            style={{
              borderRadius: '12px',
              padding: '1rem',
              background: 'linear-gradient(135deg, rgba(15,23,42,0.95), rgba(15,23,42,0.85))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              {card.photo_url && (
                <img
                  src={card.photo_url}
                  alt={card.full_name || 'Preview'}
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '999px',
                    objectFit: 'cover',
                    border: '2px solid rgba(148,163,184,0.6)',
                  }}
                />
              )}
              <div>
                <div style={{ fontWeight: 600, fontSize: '1rem' }}>
                  {card.full_name || 'Your Name'}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                  {card.title || 'Title'} {card.company ? `@ ${card.company}` : ''}
                </div>
              </div>
            </div>

            {card.bio && (
              <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.75rem' }}>{card.bio}</p>
            )}

            {card.phone && (
              <p style={{ fontSize: '0.8rem', color: '#e2e8f0', marginBottom: '0.25rem' }}>
                Phone: {card.phone}
              </p>
            )}
            {card.email && (
              <p style={{ fontSize: '0.8rem', color: '#e2e8f0', marginBottom: '0.25rem' }}>
                Email: {card.email}
              </p>
            )}
            {card.website && (
              <p style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{card.website}</p>
            )}

            {qrUrl && (
              <div style={{ marginTop: '1rem', textAlign: 'center', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <img
                  src={qrUrl}
                  alt="QR code"
                  style={{ borderRadius: '8px', background: 'white', padding: '6px', width: '120px', height: '120px' }}
                />
                <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                  Scan to view
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;

