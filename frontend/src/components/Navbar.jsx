import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { FaWallet, FaTasks, FaHome, FaUserShield, FaSignOutAlt } from 'react-icons/fa';

export default function Navbar() {
  const { user, logout, changeLanguage, preferredLang } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'ta', name: 'Tamil' },
    // others omitted for brevity but they are supported
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        
        {/* Logo */}
        <Link to="/" className="brand-logo">
          <div className="brand-icon">
            S
          </div>
          <span className="brand-text">Serve Sahayak</span>
        </Link>

        {/* Navigation Links */}
        <div className="nav-links">
          <Link to="/" className="nav-link">
            {t('Home')}
          </Link>
          <Link to="/wallet" className="nav-link">
            {t('Wallet')}
          </Link>
          <Link to="/applications" className="nav-link">
            {t('Applications')}
          </Link>
          {user?.email === 'admin@servesahayak.gov.in' && (
            <Link to="/admin" className="nav-link">
              Admin Panel
            </Link>
          )}
        </div>

        {/* Actions */}
        <div className="nav-actions">
          <select
            value={preferredLang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="select-input"
          >
            {languages.map(lang => (
              <option key={lang.code} value={lang.code}>{lang.name}</option>
            ))}
          </select>
          
          <button
            onClick={handleLogout}
            className="btn-icon"
            title="Logout"
          >
            <FaSignOutAlt size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
}
