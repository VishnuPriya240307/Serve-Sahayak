import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUpload, FaTrash, FaFilePdf, FaEdit, FaEye } from 'react-icons/fa';

export default function Wallet() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState('Aadhaar Card');
  const [editingId, setEditingId] = useState(null);
  const [editDocType, setEditDocType] = useState('');

  const docTypes = ['Aadhaar Card', 'PAN Card', 'Income Certificate', 'Caste Certificate', 'Birth Certificate', 'Bank Passbook', 'Ration Card', 'Other'];

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await axios.get('/api/wallet');
      setDocuments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('document', file);
    formData.append('document_type', docType);

    setUploading(true);
    try {
      await axios.post('/api/wallet/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null);
      fetchDocuments();
    } catch (err) {
      console.error(err);
      alert('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await axios.delete(`/api/wallet/${id}`);
      fetchDocuments();
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (doc) => {
    setEditingId(doc.id);
    setEditDocType(doc.document_type);
  };

  const saveEdit = async (id) => {
    try {
      await axios.put(`/api/wallet/${id}`, { document_type: editDocType });
      setEditingId(null);
      fetchDocuments();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={{textAlign: 'center', padding: '5rem', color: 'var(--color-text-muted)'}}>Loading wallet...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--color-text-main)' }}>My Wallet</h1>
        <p style={{ background: 'var(--color-bg-secondary)', padding: '0.5rem 1rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-text-muted)' }}>
          {documents.length} Documents Uploaded
        </p>
      </div>

      {/* Upload Form */}
      <div className="glass-panel" style={{ display: 'block' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FaUpload style={{ color: 'var(--color-primary)' }}/> Upload New Document
        </h2>
        <form onSubmit={handleUpload} style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label className="form-label">Document Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="select-input"
              style={{ width: '100%' }}
            >
              {docTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>
          <div style={{ flex: '2', minWidth: '250px' }}>
            <label className="form-label">Select File (PDF/Image)</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="form-input"
              style={{ padding: '0.5rem' }}
            />
          </div>
          <button
            type="submit"
            disabled={!file || uploading}
            className="btn btn-primary"
            style={{ height: '42px', padding: '0 2rem' }}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      {/* Document List */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', display: 'block' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: 'var(--color-bg-secondary)' }}>
              <tr>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: '600' }}>Document Name</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: '600' }}>Type</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: '600' }}>Date Uploaded</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: '600', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    No documents in your wallet yet. Upload one below to improve your scheme eligibility.
                  </td>
                </tr>
              )}
              {documents.map((doc) => (
                <tr key={doc.id} style={{ borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', transition: 'background-color var(--transition-fast)' }} onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--color-bg-primary)'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--color-surface)'}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: '500' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <FaFilePdf style={{ color: 'var(--color-danger)' }} size={20} />
                      <span title={doc.file_url.split('-').pop()} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px', display: 'inline-block' }}>
                        {doc.file_url.split('-').pop()}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                    {editingId === doc.id ? (
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                         <select
                          value={editDocType}
                          onChange={(e) => setEditDocType(e.target.value)}
                          className="select-input"
                          style={{ padding: '0.25rem 1rem 0.25rem 0.5rem' }}
                        >
                          {docTypes.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                        <button onClick={() => saveEdit(doc.id)} style={{ color: 'var(--color-primary)', fontWeight: 'bold', background: 'transparent' }}>Save</button>
                        <button onClick={() => setEditingId(null)} style={{ color: 'var(--color-text-muted)', background: 'transparent' }}>Cancel</button>
                      </div>
                    ) : (
                      <span style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-primary-hover)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                        {doc.document_type}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    {new Date(doc.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                      <a href={`http://localhost:5000${doc.file_url}`} target="_blank" rel="noreferrer" style={{ color: 'var(--color-accent)' }} title="View Document">
                        <FaEye size={18} />
                      </a>
                      {editingId !== doc.id && (
                         <button onClick={() => startEdit(doc)} style={{ color: 'var(--color-warning)', background: 'transparent' }} title="Change Type">
                           <FaEdit size={18} />
                         </button>
                      )}
                      <button onClick={() => handleDelete(doc.id)} style={{ color: 'var(--color-danger)', background: 'transparent' }} title="Delete">
                        <FaTrash size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
