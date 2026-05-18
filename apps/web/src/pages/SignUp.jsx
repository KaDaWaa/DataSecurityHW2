import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001';

export default function SignUp() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [identificationNumber, setIdentificationNumber] = useState('');
  const [creditCardNumber, setCreditCardNumber] = useState('');
  const [creditCardCvc, setCreditCardCvc] = useState('');
  const [creditCardExpiryDate, setCreditCardExpiryDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    if (!/^[0-9]{9}$/.test(identificationNumber)) {
      setError('Identification Number must be exactly 9 digits.');
      return;
    }
    if (!/^[0-9]{16}$/.test(creditCardNumber)) {
      setError('Credit Card Number must be exactly 16 digits.');
      return;
    }
    if (!/^[0-9]{3}$/.test(creditCardCvc)) {
      setError('Credit Card CVC must be exactly 3 digits.');
      return;
    }
    if (!/^(0[1-9]|1[0-2])[0-9]{2}$/.test(creditCardExpiryDate)) {
      setError('Credit Card Expiry Date must be in MMYY format and have a valid month.');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/register`, { 
        username, 
        password,
        identification_number: identificationNumber,
        credit_card_number: creditCardNumber,
        credit_card_cvc: creditCardCvc,
        credit_card_expiry_date: creditCardExpiryDate
      });
      setSuccess('Account created! Redirecting to login…');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card wide">
        <div className="auth-logo">
          <div className="auth-logo-icon">🔐</div>
          <span className="auth-logo-text">SecureApp</span>
        </div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join SecureApp today — it&apos;s free</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-section-title">Account Details</div>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirm">Confirm Password</label>
              <input
                id="confirm"
                type="password"
                placeholder="Repeat your password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="form-section-title">Verification & Billing</div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="identificationNumber">Identification Number</label>
              <input
                id="identificationNumber"
                type="text"
                className={identificationNumber ? (/^[0-9]{9}$/.test(identificationNumber) ? 'valid' : 'invalid') : ''}
                placeholder="9-digit ID"
                value={identificationNumber}
                onChange={e => setIdentificationNumber(e.target.value.replace(/\D/g, '').slice(0, 9))}
                required
                pattern="[0-9]{9}"
                title="Must be exactly 9 digits"
              />
            </div>
            <div className="form-group">
              <label htmlFor="creditCardNumber">Credit Card Number</label>
              <input
                id="creditCardNumber"
                type="text"
                className={creditCardNumber ? (/^[0-9]{16}$/.test(creditCardNumber) ? 'valid' : 'invalid') : ''}
                placeholder="16-digit card number"
                value={creditCardNumber}
                onChange={e => setCreditCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                required
                pattern="[0-9]{16}"
                title="Must be exactly 16 digits"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="creditCardCvc">CVC</label>
              <input
                id="creditCardCvc"
                type="text"
                className={creditCardCvc ? (/^[0-9]{3}$/.test(creditCardCvc) ? 'valid' : 'invalid') : ''}
                placeholder="3-digit CVC"
                value={creditCardCvc}
                onChange={e => setCreditCardCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                required
                pattern="[0-9]{3}"
                title="Must be exactly 3 digits"
              />
            </div>
            <div className="form-group">
              <label htmlFor="creditCardExpiryDate">Expiry Date (MMYY)</label>
              <input
                id="creditCardExpiryDate"
                type="text"
                className={creditCardExpiryDate ? (/^(0[1-9]|1[0-2])[0-9]{2}$/.test(creditCardExpiryDate) ? 'valid' : 'invalid') : ''}
                placeholder="MMYY"
                value={creditCardExpiryDate}
                onChange={e => setCreditCardExpiryDate(e.target.value.replace(/\D/g, '').slice(0, 4))}
                required
                pattern="(0[1-9]|1[0-2])[0-9]{2}"
                title="Must be in MMYY format, e.g., 1225"
              />
            </div>
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Sign Up'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
