import React, { useEffect, useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import { QRCodeCanvas } from 'qrcode.react';
import { useParams } from 'react-router-dom';
import '../Login.css';
import { supabase } from '../components/supabaseClient';

const CardView = () => {
  const { slug } = useParams();
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const cardRef = useRef(null);
  const printRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');

      const { data, error: cardError } = await supabase
        .from('cards')
        .select('*')
        .eq('slug', slug)
        .single()
        .maybeSingle();

      if (cardError || !data) {
        setError('This card could not be found.');
      } else {
        setCard(data);
        // Simple view counter stub – increments a numeric field.
        // For production, prefer a Postgres function with security definer.
        void supabase
          .from('cards')
          .update({ view_count: (data.view_count || 0) + 1 })
          .eq('id', data.id);
      }

      setLoading(false);
    };

    load();
  }, [slug]);

  const openWhatsApp = () => {
    if (!card?.whatsapp_number) return;
    const phone = card.whatsapp_number.replace(/[^\d]/g, '');
    const text = encodeURIComponent(card.whatsapp_message || 'Hi, I got your digital visiting card.');
    const url = `https://wa.me/${phone}?text=${text}`;
    window.open(url, '_blank');
  };

  const upiLink =
    card?.upi_id && card.full_name
      ? `upi://pay?pa=${encodeURIComponent(card.upi_id)}&pn=${encodeURIComponent(
        card.full_name,
      )}&cu=INR`
      : '';

  const handleSaveContact = () => {
    if (!card) return;

    const [firstName, ...rest] = (card.full_name || '').split(' ');
    const lastName = rest.join(' ');

    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${lastName};${firstName};;;`,
      `FN:${card.full_name}`,
      card.phone ? `TEL;TYPE=CELL:${card.phone}` : '',
      card.email ? `EMAIL:${card.email}` : '',
      card.website ? `URL:${card.website}` : '',
      card.address ? `ADR;TYPE=WORK:;;${card.address};${card.city};${card.state};;India` : '',
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${card.slug || 'contact'}.vcf`;
    a.click();
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: card.full_name,
          text: `Check out ${card.full_name}'s digital business card!`,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleDownloadImage = async () => {
    if (!printRef.current) return;

    // Temporarily make it visible for capture (but absolutely positioned so unchanged flow)
    printRef.current.style.display = 'block';

    try {
      const canvas = await html2canvas(printRef.current, {
        backgroundColor: '#0f172a', // Dark background
        scale: 2, // Higher resolution
        useCORS: true,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${card.slug || 'business-card'}.png`;
      a.click();
    } catch (err) {
      console.error('Download failed', err);
      alert('Could not download image.');
    } finally {
      // Hide it again
      printRef.current.style.display = 'none';
    }
  };

  if (loading) {
    return <div className="login-card glass fade-in">Loading card...</div>;
  }

  if (error || !card) {
    return (
      <div className="login-card glass fade-in">
        <div className="login-header">
          <h2>Digital Visiting Card</h2>
          <p>{error || 'Card not found.'}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hidden Printable Business Card */}
      <div
        ref={printRef}
        style={{
          display: 'none',
          width: '400px', // Portrait width
          padding: '2rem',
          background: 'linear-gradient(135deg, #1e1b4b, #0f172a)', // Matches theme
          color: '#f8fafc',
          fontFamily: "'Outfit', sans-serif",
          borderRadius: '16px', // Rounded corners like preview
          boxSizing: 'border-box',
          maxHeight: '600px',

        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          {card.photo_url ? (
            <img
              src={card.photo_url}
              style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(253, 101, 0, 0.5)' }}
            />
          ) : (
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
              {card.full_name[0]}
            </div>
          )}
          <div>
            <h1 style={{ fontSize: '1.5rem', margin: 0, fontWeight: 700, background: 'linear-gradient(135deg, #fdba74, #fd6500)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {card.full_name}
            </h1>
            <p style={{ fontSize: '0.95rem', color: '#cbd5e1', marginTop: '0.2rem' }}>{card.title}</p>
            {card.company && <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.1rem' }}>{card.company}</p>}
          </div>
        </div>

        {card.bio && (
          <p style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '1.5rem', lineHeight: '1.4' }}>{card.bio}</p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
          {card.phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.1rem' }}>📞</span>
              <span style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>{card.phone}</span>
            </div>
          )}
          {card.email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.1rem' }}>✉️</span>
              <span style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>{card.email}</span>
            </div>
          )}
          {card.website && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.1rem' }}>🌐</span>
              <span style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>{card.website}</span>
            </div>
          )}
          {card.address && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.1rem' }}>📍</span>
              <span style={{ fontSize: '0.95rem', color: '#e2e8f0' }}>
                {card.city || card.address}
              </span>
            </div>
          )}
        </div>

        {/* QR Code Section */}
        <div style={{ marginTop: '2rem', textAlign: 'center', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'inline-block', padding: '0.5rem', background: 'white', borderRadius: '8px' }}>
            <QRCodeCanvas value={window.location.href} size={120} />
          </div>
          <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#94a3b8' }}>Scan to connect</p>
        </div>
      </div>

      {/* Main Card View */}
      <div className="login-card glass fade-in" ref={cardRef} style={{ maxWidth: '480px', textAlign: 'left' }}>
        <div className="login-header">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {card.photo_url && (
                <img
                  src={card.photo_url}
                  alt={card.full_name}
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '999px',
                    objectFit: 'cover',
                    border: '2px solid rgba(148,163,184,0.6)',
                  }}
                />
              )}
              <div>
                <h2>{card.full_name}</h2>
                <p>
                  {card.title}
                  {card.company ? ` @ ${card.company}` : ''}
                </p>
                {card.category && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.2rem' }}>
                    {card.category}
                  </p>
                )}
              </div>
            </div>
            <span
              style={{
                padding: '0.15rem 0.5rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                background:
                  card.plan === 'premium'
                    ? 'linear-gradient(135deg,#f97316,#facc15)'
                    : 'rgba(148,163,184,0.2)',
                color: card.plan === 'premium' ? '#0f172a' : '#e2e8f0',
              }}
            >
              {card.plan === 'premium' ? 'Premium' : 'Free'}
            </span>
          </div>
        </div>

        {card.bio && (
          <p style={{ marginBottom: '1rem', color: '#cbd5e1', fontSize: '0.95rem' }}>{card.bio}</p>
        )}

        {card.phone && (
          <div className="input-group">
            <label>Phone</label>
            <p style={{ color: '#e2e8f0' }}>{card.phone}</p>
          </div>
        )}

        {card.email && (
          <div className="input-group">
            <label>Email</label>
            <p style={{ color: '#e2e8f0' }}>{card.email}</p>
          </div>
        )}

        {card.website && (
          <div className="input-group">
            <label>Website</label>
            <a
              href={card.website}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--primary)', fontSize: '0.95rem' }}
            >
              {card.website}
            </a>
          </div>
        )}

        {card.address && (
          <div className="input-group">
            <label>Address</label>
            <p style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>
              {card.address}
              {card.city ? `, ${card.city}` : ''}
              {card.state ? `, ${card.state}` : ''}
            </p>
          </div>
        )}

        {card.instagram && (
          <div className="input-group">
            <label>Instagram</label>
            <a
              href={card.instagram}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--primary)', fontSize: '0.95rem' }}
            >
              {card.instagram}
            </a>
          </div>
        )}

        {card.linkedin && (
          <div className="input-group">
            <label>LinkedIn</label>
            <a
              href={card.linkedin}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--primary)', fontSize: '0.95rem' }}
            >
              {card.linkedin}
            </a>
          </div>
        )}

        {card.gst_number && (
          <div className="input-group">
            <label>GST Number</label>
            <p style={{ color: '#e2e8f0' }}>{card.gst_number}</p>
          </div>
        )}

        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }} className="no-print">
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              className="login-btn"
              onClick={handleShare}
              style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}
            >
              📤 Share
            </button>
            <button
              type="button"
              className="login-btn"
              onClick={handleDownloadImage}
              style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}
            >
              🖼️ Image
            </button>
          </div>

          <button type="button" className="login-btn" onClick={handleSaveContact}>
            Save to Contacts
          </button>

          {card.phone && (
            <button
              type="button"
              className="login-btn"
              style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)' }}
              onClick={() => (window.location.href = `tel:${card.phone}`)}
            >
              Call
            </button>
          )}

          {card.whatsapp_number && (
            <button
              type="button"
              className="login-btn"
              style={{ background: 'linear-gradient(135deg,#22c55e,#15803d)' }}
              onClick={openWhatsApp}
            >
              WhatsApp
            </button>
          )}

          {upiLink && (
            <a
              href={upiLink}
              className="login-btn"
              style={{
                display: 'inline-block',
                textAlign: 'center',
                lineHeight: 'normal',
                textDecoration: 'none',
              }}
            >
              Pay via UPI
            </a>
          )}
        </div>

        {card.plan !== 'premium' && (
          <p
            style={{
              marginTop: '1.25rem',
              fontSize: '0.75rem',
              textAlign: 'center',
              color: '#64748b',
            }}
          >
            Made with Digital Visiting Card • Free Plan
          </p>
        )}
      </div>
    </>
  );
};

export default CardView;

