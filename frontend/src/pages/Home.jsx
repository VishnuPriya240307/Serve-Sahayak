import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { FaInfoCircle, FaVolumeUp, FaRegHandPointer, FaCheckCircle, FaFilter, FaTimes } from 'react-icons/fa';

export default function Home() {
  const { user, preferredLang } = useAuth();
  const { t } = useTranslation();
  const [baseSchemes, setBaseSchemes] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [filteredSchemes, setFilteredSchemes] = useState([]);
  const [lifeEventFilter, setLifeEventFilter] = useState('');
  const [walletStats, setWalletStats] = useState(0);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [message, setMessage] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);

  // Use SpeechSynthesis
  const synth = window.speechSynthesis;

  const lifeEvents = [
    'Student', 'Farmer Support', 'Women Empowerment', 'Starting a Business',
    'Senior Citizen', 'Healthcare', 'Housing', 'Job Seeker', 'Disability Support', 'Marriage Assistance'
  ];

  // Fetch initial base schemes
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schemesRes, docsRes] = await Promise.all([
          axios.get('/api/schemes/recommended'),
          axios.get('/api/wallet')
        ]);
        setBaseSchemes(schemesRes.data);
        setWalletStats(docsRes.data.length);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Translate automatically when language changes
  useEffect(() => {
    const translateSchemes = async () => {
      if (baseSchemes.length === 0) return;

      if (preferredLang === 'en') {
        setSchemes(baseSchemes);
        setFilteredSchemes(baseSchemes);
        return;
      }

      setIsTranslating(true);
      try {
        const res = await axios.post('/api/translate/schemes', {
          schemes: baseSchemes,
          targetLanguage: preferredLang
        });
        setSchemes(res.data);
        setFilteredSchemes(res.data);
        setLifeEventFilter('');
      } catch (err) {
        console.error('Translation failed', err);
        setSchemes(baseSchemes); // Fallback to English
        setFilteredSchemes(baseSchemes);
      } finally {
        setIsTranslating(false);
      }
    };
    translateSchemes();
  }, [baseSchemes, preferredLang]);

  // Adjust filtering
  useEffect(() => {
    if (lifeEventFilter) {
      setFilteredSchemes(schemes.filter(s => s.life_event === lifeEventFilter));
    } else {
      setFilteredSchemes(schemes);
    }
  }, [lifeEventFilter, schemes]);

  const speakScheme = (scheme) => {
    if (synth.speaking) synth.cancel();

    const langMap = {
      'en': 'en-IN',
      'hi': 'hi-IN',
      'ta': 'ta-IN',
      'te': 'te-IN'
    };

    const textToSpeak = `${scheme.name}. ${scheme.description}.`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = langMap[preferredLang] || 'en-IN';
    synth.speak(utterance);
  };

  const handleApply = async (schemeId) => {
    setApplyingId(schemeId);
    setMessage('');
    try {
      await axios.post('/api/applications', { scheme_id: schemeId });
      setMessage('Successfully applied! Check My Applications.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      alert(err.response?.data?.msg || 'Could not apply');
    } finally {
      setApplyingId(null);
    }
  };

  if (loading) return <div style={{textAlign: 'center', padding: '5rem', color: 'var(--color-text-muted)'}}>Loading dashboard...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <h1 className="hero-title">{t('Welcome')}, {user?.name}!</h1>
          <p className="hero-subtitle">
            {isTranslating ? 'Translating government schemes to your preferred language via Gemini AI...' : 'Discover government schemes tailored exactly for you based on your profile and uploaded documents.'}
          </p>
        </div>
        <div className="hero-stats">
          <div className="stat-card">
            <div className="stat-value">{walletStats}</div>
            <div className="stat-label">Wallet Docs</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{schemes.length}</div>
            <div className="stat-label">Schemes</div>
          </div>
        </div>
      </div>

      {message && (
        <div className="alert alert-success">
          <FaCheckCircle />
          {message}
        </div>
      )}

      {/* Filters */}
      <div className="glass-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '600', color: 'var(--color-text-main)' }}>
          <FaFilter style={{ color: 'var(--color-primary)' }} />
          <span>Filter by Life Event</span>
        </div>
        <div className="filters-bar">
          <button 
            onClick={() => setLifeEventFilter('')} 
            className={`filter-btn ${lifeEventFilter === '' ? 'active' : ''}`}
          >
            All
          </button>
          {lifeEvents.map(event => (
            <button
              key={event}
              onClick={() => setLifeEventFilter(event)}
              className={`filter-btn ${lifeEventFilter === event ? 'active' : ''}`}
            >
              {event}
            </button>
          ))}
        </div>
      </div>

      {/* Schemes Grid */}
      <div className="scheme-grid">
        {filteredSchemes.map(scheme => (
          <div key={scheme.id} className="premium-card">
            {/* Header */}
            <div className="card-header">
              <div 
                className="card-action-top" 
                onClick={() => speakScheme(scheme)} 
                title="Listen to details"
              >
                <FaVolumeUp size={16} />
              </div>
              <span className="card-badge">{scheme.life_event}</span>
              <h3 className="card-title">{scheme.name}</h3>
            </div>
            
            {/* Body */}
            <div className="card-body">
              <p className="card-desc">{scheme.description}</p>
              
              <div className="card-meta">
                <div className="meta-row">
                  <span className="meta-label">Eligibility Score</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div className="progress-bar-container">
                      <div className="progress-bar-fill" style={{ width: `${scheme.eligibility_score}%`, background: scheme.eligibility_score > 70 ? 'var(--color-primary)' : scheme.eligibility_score > 40 ? 'var(--color-warning)' : 'var(--color-danger)' }}></div>
                    </div>
                    <span className="meta-value" style={{ color: scheme.eligibility_score > 70 ? 'var(--color-primary-hover)' : scheme.eligibility_score > 40 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                      {scheme.eligibility_score}%
                    </span>
                  </div>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Income Limit</span>
                  <span className="meta-value">{scheme.income_limit ? `₹${scheme.income_limit.toLocaleString()}` : 'No Limit'}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Documents</span>
                  <span className="meta-value" style={{ color: 'var(--color-accent)', cursor: 'help' }} title={scheme.required_documents}>Hover to view</span>
                </div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="card-footer">
              <button className="link-btn" onClick={() => setSelectedScheme(scheme)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <FaInfoCircle /> Details
              </button>
              <button
                onClick={() => handleApply(scheme.id)}
                disabled={applyingId === scheme.id}
                className="btn btn-primary"
              >
                {applyingId === scheme.id ? 'Applying...' : <><FaRegHandPointer /> Apply</>}
              </button>
            </div>
          </div>
        ))}

        {filteredSchemes.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 0', color: 'var(--color-text-muted)' }}>
            No schemes found for this category.
          </div>
        )}
      </div>

      {/* Scheme Details Modal */}
      {selectedScheme && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div className="auth-card" style={{ maxWidth: '600px', backgroundColor: 'var(--color-surface)', border: 'none', borderRadius: 'var(--radius-2xl)', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <span className="card-badge" style={{ marginBottom: '0.5rem' }}>{selectedScheme.life_event}</span>
                <h2 style={{ fontSize: '1.5rem', color: 'var(--color-text-main)' }}>{selectedScheme.name}</h2>
              </div>
              <button onClick={() => setSelectedScheme(null)} style={{ background: 'var(--color-bg-secondary)', border: 'none', color: 'var(--color-text-muted)', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer' }}>
                <FaTimes size={20} />
              </button>
            </div>
            
            <div style={{ overflowY: 'auto', paddingRight: '0.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h4 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: 'bold' }}>Description</h4>
                <p style={{ color: 'var(--color-text-main)', lineHeight: '1.6' }}>{selectedScheme.description}</p>
              </div>

              <div>
                <h4 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: 'bold' }}>Benefits</h4>
                <p style={{ color: 'var(--color-primary-hover)', fontWeight: '500', background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  {selectedScheme.benefits || 'Details not provided.'}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ background: 'var(--color-bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                   <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.25rem', fontWeight: 'bold' }}>Eligible Category</h4>
                   <span style={{ fontWeight: '500' }}>{selectedScheme.eligible_category || 'All'}</span>
                </div>
                <div style={{ background: 'var(--color-bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                   <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.25rem', fontWeight: 'bold' }}>Income Limit</h4>
                   <span style={{ fontWeight: '500' }}>{selectedScheme.income_limit ? `₹${selectedScheme.income_limit.toLocaleString()}` : 'No Limit'}</span>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: 'bold' }}>Required Documents</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {selectedScheme.required_documents ? selectedScheme.required_documents.split(',').map(doc => (
                    <span key={doc} style={{ border: '1px solid var(--color-border)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem' }}>{doc.trim()}</span>
                  )) : <span style={{ color: 'var(--color-text-muted)' }}>None</span>}
                </div>
              </div>

              {selectedScheme.application_steps && (
                <div>
                  <h4 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: 'bold' }}>Step-by-Step Guidance</h4>
                  <div style={{ background: 'var(--color-bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)', whiteSpace: 'pre-line', lineHeight: '1.6' }}>
                    {selectedScheme.application_steps}
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                onClick={() => setSelectedScheme(null)} 
                className="btn btn-outline"
              >
                Close
              </button>
              
              {selectedScheme.external_link ? (
                <a 
                  href={selectedScheme.external_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  onClick={() => setSelectedScheme(null)}
                >
                  Apply Externally
                </a>
              ) : (
                <button 
                  onClick={() => { handleApply(selectedScheme.id); setSelectedScheme(null); }}
                  disabled={applyingId === selectedScheme.id}
                  className="btn btn-primary"
                >
                  {applyingId === selectedScheme.id ? 'Applying...' : 'Apply Now'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
