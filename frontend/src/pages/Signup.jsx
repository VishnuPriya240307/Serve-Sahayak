import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    category: '',
    income: '',
    preferred_language: 'en'
  });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register({
        ...formData,
        income: formData.income ? parseFloat(formData.income) : undefined
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: '800px' }}>
        <div className="auth-header">
          <h2 className="auth-title">Create your account</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>Join Serve Sahayak to discover specific schemes tailored for you</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Full Name</label>
            <input name="name" type="text" required onChange={handleChange} className="form-input" placeholder="John Doe" />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email</label>
            <input name="email" type="email" onChange={handleChange} className="form-input" placeholder="john@example.com" />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input name="phone" type="text" required onChange={handleChange} className="form-input" placeholder="1234567890" />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input name="password" type="password" required onChange={handleChange} className="form-input" placeholder="Strong password" />
          </div>

          <div className="form-group">
            <label className="form-label">Preferred Language</label>
            <select name="preferred_language" onChange={handleChange} className="select-input" style={{ width: '100%' }}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="ta">Tamil</option>
              <option value="te">Telugu</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Annual Income (₹)</label>
            <input name="income" type="number" onChange={handleChange} className="form-input" placeholder="e.g. 200000" />
          </div>

          <div className="form-group">
            <label className="form-label">Category / Profession</label>
            <select name="category" onChange={handleChange} className="select-input" style={{ width: '100%' }}>
              <option value="">Select Category</option>
              <option value="Farmer">Farmer</option>
              <option value="Student">Student</option>
              <option value="Women">Women</option>
              <option value="Senior Citizen">Senior Citizen</option>
              <option value="SC/ST">SC/ST</option>
              <option value="BPL">BPL (Below Poverty Line)</option>
              <option value="Unemployed">Unemployed</option>
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
              Create Account
            </button>
          </div>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="link-btn" style={{ display: 'inline' }}>
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
}
