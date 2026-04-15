import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState([]);
  const [editId, setEditId] = useState(null);
  const [newScheme, setNewScheme] = useState({
    name: '', description: '', income_limit: '',
    eligible_category: '', required_documents: '',
    benefits: '', life_event: '',
    external_link: '', application_steps: ''
  });

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    try {
      const res = await axios.get('/api/schemes');
      setSchemes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddOrUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newScheme,
        income_limit: newScheme.income_limit ? parseFloat(newScheme.income_limit) : null,
      };
      
      // Clean up empty optional strings to null for DB integrity if necessary, though optional strings are fine in Prisma.
      if (!payload.external_link) delete payload.external_link;
      if (!payload.application_steps) delete payload.application_steps;

      if (editId) {
        await axios.put(`/api/schemes/${editId}`, payload);
        alert('Scheme Updated Successfully');
      } else {
        await axios.post('/api/schemes', payload);
        alert('Scheme Added Successfully');
      }
      
      setNewScheme({
        name: '', description: '', income_limit: '',
        eligible_category: '', required_documents: '',
        benefits: '', life_event: '',
        external_link: '', application_steps: ''
      });
      setEditId(null);
      fetchSchemes();
    } catch (err) {
      console.error(err);
      alert('Error updating scheme');
    }
  };

  const startEdit = (scheme) => {
    setEditId(scheme.id);
    setNewScheme({
      name: scheme.name || '',
      description: scheme.description || '',
      income_limit: scheme.income_limit || '',
      eligible_category: scheme.eligible_category || '',
      required_documents: scheme.required_documents || '',
      benefits: scheme.benefits || '',
      life_event: scheme.life_event || '',
      external_link: scheme.external_link || '',
      application_steps: scheme.application_steps || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditId(null);
    setNewScheme({
      name: '', description: '', income_limit: '',
      eligible_category: '', required_documents: '',
      benefits: '', life_event: '',
      external_link: '', application_steps: ''
    });
  };

  const handleDeleteScheme = async (id) => {
    if (!window.confirm("Are you sure you want to delete this scheme?")) return;
    try {
      await axios.delete(`/api/schemes/${id}`);
      fetchSchemes();
    } catch (err) {
      console.error(err);
    }
  };

  if (user?.email !== 'admin@servesahayak.gov.in') {
    return <div style={{textAlign: 'center', padding: '5rem', color: 'var(--color-danger)', fontWeight: 'bold', fontSize: '1.25rem'}}>Access Denied. Admins Only.</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', color: 'var(--color-text-main)' }}>Admin Dashboard</h1>

      <div className="glass-panel" style={{ display: 'block' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>
          {editId ? 'Update Scheme' : 'Add New Scheme'}
        </h2>
        <form onSubmit={handleAddOrUpdate} style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
           <input required type="text" placeholder="Scheme Name" className="form-input" style={{ flex: '1 1 calc(50% - 1rem)' }} value={newScheme.name} onChange={e => setNewScheme({...newScheme, name: e.target.value})} />
           <input required type="text" placeholder="Life Event Category" className="form-input" style={{ flex: '1 1 calc(50% - 1rem)' }} value={newScheme.life_event} onChange={e => setNewScheme({...newScheme, life_event: e.target.value})} />
           <input type="number" placeholder="Income Limit (optional)" className="form-input" style={{ flex: '1 1 calc(50% - 1rem)' }} value={newScheme.income_limit} onChange={e => setNewScheme({...newScheme, income_limit: e.target.value})} />
           <input type="text" placeholder="Eligible Category (e.g. Farmer, All)" className="form-input" style={{ flex: '1 1 calc(50% - 1rem)' }} value={newScheme.eligible_category} onChange={e => setNewScheme({...newScheme, eligible_category: e.target.value})} />
           <input type="text" placeholder="Required Documents (comma separated)" className="form-input" style={{ flex: '1 1 calc(50% - 1rem)' }} value={newScheme.required_documents} onChange={e => setNewScheme({...newScheme, required_documents: e.target.value})} />
           <input type="text" placeholder="External Link for Application (optional)" className="form-input" style={{ flex: '1 1 calc(50% - 1rem)' }} value={newScheme.external_link} onChange={e => setNewScheme({...newScheme, external_link: e.target.value})} />
           <input type="text" placeholder="Benefits Overview" className="form-input" style={{ width: '100%' }} value={newScheme.benefits} onChange={e => setNewScheme({...newScheme, benefits: e.target.value})} />
           <textarea placeholder="Step-by-Step Guidance Instructions (optional)" className="form-input" style={{ width: '100%', height: '80px', resize: 'vertical' }} value={newScheme.application_steps} onChange={e => setNewScheme({...newScheme, application_steps: e.target.value})}></textarea>
           <textarea required placeholder="Full Scheme Description" className="form-input" style={{ width: '100%', height: '120px', resize: 'vertical' }} value={newScheme.description} onChange={e => setNewScheme({...newScheme, description: e.target.value})}></textarea>
          
          <div style={{ width: '100%', marginTop: '1rem', display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
              {editId ? 'Update Scheme' : 'Add Scheme'}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit} className="btn" style={{ padding: '0.75rem 2rem', background: 'var(--color-bg-secondary)', color: 'var(--color-text-main)' }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="glass-panel" style={{ display: 'block', padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>Manage Schemes ({schemes.length})</h2>
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr>
                        <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}>ID</th>
                        <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}>Name</th>
                        <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}>Category</th>
                        <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}>Link</th>
                        <th style={{ padding: '1rem 0', color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)', textAlign: 'right' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {schemes.map(s => (
                        <tr key={s.id} style={{ borderBottom: '1px solid var(--color-bg-secondary)' }}>
                            <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>{s.id}</td>
                            <td style={{ padding: '1rem 0', fontWeight: '500' }}>{s.name}</td>
                            <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>{s.life_event}</td>
                            <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>{s.external_link ? 'Yes' : 'No'}</td>
                            <td style={{ padding: '1rem 0', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                <button onClick={() => startEdit(s)} className="btn" style={{ color: 'var(--color-primary)', padding: '0.5rem 1rem', background: 'transparent' }} onMouseOver={e=>e.currentTarget.style.background='var(--color-bg-secondary)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>Edit</button>
                                <button onClick={() => handleDeleteScheme(s.id)} className="btn" style={{ color: 'var(--color-danger)', padding: '0.5rem 1rem', background: 'transparent' }} onMouseOver={e=>e.currentTarget.style.background='var(--color-bg-secondary)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>Delete</button>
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
