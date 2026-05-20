import { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { unlockLink } from '../utils/storage';

export default function UnlockTab({ code }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      setError('Password is required');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      const data = await unlockLink(code, password);
      // Redirect to the original URL
      window.location.href = data.originalUrl;
    } catch (err) {
      setError(err.message || 'Incorrect password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', marginTop: '-10vh' }}>
      <div className="glass-panel" style={{ padding: '3rem', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <Lock size={48} className="text-accent" style={{ marginBottom: '1rem' }} />
        <h2 style={{ marginBottom: '0.5rem' }}>Protected Link</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          This link (short.ly/{code}) is password protected. Enter the password to continue.
        </p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="form-group">
            <div className="input-prefix">
              <Unlock size={20} />
              <input 
                type="password" 
                placeholder="Enter password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
          </div>
          
          {error && <p style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>{error}</p>}
          
          <button type="submit" className="primary" style={{ width: '100%' }} disabled={isLoading}>
            {isLoading ? 'Verifying...' : 'Unlock Link'}
          </button>
        </form>
      </div>
    </div>
  );
}
