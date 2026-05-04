import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001';

export default function Welcome() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Fetch the logged-in user's name from the JWT cookie
  useEffect(() => {
    axios
      .get(`${API}/me`, { withCredentials: true })
      .then(res => {
        setUsername(res.data.user.username);
        setIsAdmin(res.data.user.is_admin);
        setCurrentUser(res.data.user);
      })
      .catch(() => navigate('/login', { replace: true }));
  }, [navigate]);

  const handleLogout = async () => {
    await axios.post(`${API}/logout`, {}, { withCredentials: true });
    navigate('/login');
  };

  return (
    <div className="welcome-wrapper">
      <div className="welcome-card">
        <div className="welcome-avatar">👤</div>
        <h1 className="welcome-title">
          Hello, <span>{username || '…'}</span>!
        </h1>
        <p className="welcome-body">
          You have successfully authenticated. This is your secure dashboard.
        </p>

        <div className="badge-row">
          <span className="badge badge-purple">🛡️ Authenticated</span>
          <span className="badge badge-pink">⚡ SHA-256</span>
          <span className="badge badge-green">✓ JWT Session</span>
          {isAdmin && <span className="badge badge-admin">👑 Admin</span>}
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '24px', flexWrap: 'wrap' }}>
          {isAdmin && (
            <Link to="/admin" className="btn-admin" style={{ marginBottom: 0 }}>
              🛡️ Admin Panel
            </Link>
          )}
          <button 
            className="btn-admin" 
            style={{ marginBottom: 0, background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: '#fff' }}
            onClick={() => setShowModal(true)}
          >
            💳 View Billing Info
          </button>
        </div>

        <button className="btn-logout" onClick={handleLogout}>
          Sign Out
        </button>
      </div>

      {/* Credit Card Modal */}
      {showModal && currentUser && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            <h2 className="modal-title">💳 Your Billing Info</h2>
            <div className="cc-info-grid">
              <div className="cc-field">
                <span className="cc-label">Identification Number</span>
                <span className="cc-value">{currentUser.identification_number || 'N/A'}</span>
              </div>
              <div className="cc-field">
                <span className="cc-label">Credit Card Number</span>
                <span className="cc-value">
                  {currentUser.credit_card_number
                    ? currentUser.credit_card_number.match(/.{1,4}/g)?.join(' ')
                    : 'N/A'}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="cc-field">
                  <span className="cc-label">Expiry (MM/YY)</span>
                  <span className="cc-value">
                    {currentUser.credit_card_expiry_date
                      ? `${currentUser.credit_card_expiry_date.slice(0, 2)}/${currentUser.credit_card_expiry_date.slice(2)}`
                      : 'N/A'}
                  </span>
                </div>
                <div className="cc-field">
                  <span className="cc-label">CVC</span>
                  <span className="cc-value">{currentUser.credit_card_cvc || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
