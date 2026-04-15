import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { FaTrash, FaCheckCircle, FaSpinner, FaTimesCircle, FaClock } from 'react-icons/fa';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/api/applications');
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw and delete this application?')) return;
    try {
      await axios.delete(`/api/applications/${id}`);
      fetchApplications();
    } catch (err) {
      console.error(err);
      alert('Failed to delete application');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved': return <FaCheckCircle />;
      case 'Rejected': return <FaTimesCircle />;
      case 'Under Review': return <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />;
      default: return <FaClock />; // Submitted
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Approved': return { bg: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-primary-hover)' };
      case 'Rejected': return { bg: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)' };
      case 'Under Review': return { bg: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' };
      default: return { bg: 'rgba(15, 118, 110, 0.1)', color: 'var(--color-accent)' }; // Submitted
    }
  };

  if (loading) return <div style={{textAlign: 'center', padding: '5rem', color: 'var(--color-text-muted)'}}>Loading applications...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--color-text-main)' }}>{t('Applications')}</h1>
        <p style={{ background: 'var(--color-bg-secondary)', padding: '0.5rem 1rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-text-muted)' }}>
          {applications.length} Total Applications
        </p>
      </div>

      <div className="glass-panel" style={{ padding: 0, display: 'block', overflow: 'hidden' }}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {applications.length === 0 && (
            <li style={{ padding: '4rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              <p style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>You haven't applied for any schemes yet.</p>
              <a href="/" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>Explore schemes</a>
            </li>
          )}
          {applications.map((app, idx) => {
            const statusStyle = getStatusStyle(app.status);
            return (
              <li key={app.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem', borderBottom: idx !== applications.length - 1 ? '1px solid var(--color-border)' : 'none', background: 'var(--color-surface)', transition: 'background-color var(--transition-fast)' }} onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--color-bg-primary)'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--color-surface)'}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', color: 'var(--color-text-main)', margin: 0 }}>{app.scheme.name}</h3>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-text-muted)', background: 'var(--color-bg-secondary)', padding: '0.25rem 0.75rem', borderRadius: '9999px', textTransform: 'uppercase' }}>
                      {app.scheme.life_event}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                    Applied on: <span style={{ fontWeight: '600', color: 'var(--color-text-main)' }}>{new Date(app.submitted_at).toLocaleDateString()}</span>
                  </div>
                  
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 1rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '600', backgroundColor: statusStyle.bg, color: statusStyle.color }}>
                    {getStatusIcon(app.status)}
                    {app.status}
                  </div>
                </div>
                
                <div>
                   <button
                      onClick={() => handleDelete(app.id)}
                      className="btn"
                      style={{ color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.2)', backgroundColor: 'transparent' }}
                      onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                      onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <FaTrash /> Withdraw
                    </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
