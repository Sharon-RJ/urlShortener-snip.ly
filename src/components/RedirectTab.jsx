import { useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { getLinkById, logClick } from '../utils/storage';

export default function RedirectTab() {
  const [shortCode, setShortCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRedirect = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!shortCode) {
      setError('Please enter a short code');
      return;
    }

    // Clean up input if user pastes full URL
    const code = shortCode.replace('short.ly/', '').trim();
    
    const link = getLinkById(code);
    
    if (!link) {
      setError('Short link not found. It may have been deleted or never existed.');
      return;
    }

    // Log the click
    logClick(code);
    
    setSuccess(`Redirecting to ${link.originalUrl}...`);
    
    // Simulate redirect
    setTimeout(() => {
      window.open(link.originalUrl, '_blank');
      setSuccess('');
      setShortCode('');
    }, 800);
  };

  return (
    <div className="content-area">
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>
          Simulate a redirect by entering a short code. This will log a click and open the destination URL.
        </p>

        <form onSubmit={handleRedirect}>
          <div className="form-group">
            <div className="input-row">
              <div className="input-prefix" style={{ flex: 1 }}>
                <Search size={20} />
                <input 
                  type="text" 
                  placeholder="Enter short code (e.g. abc123)" 
                  value={shortCode}
                  onChange={(e) => setShortCode(e.target.value)}
                />
              </div>
              <button type="submit" className="primary">
                <ExternalLink size={18} />
                Redirect
              </button>
            </div>
          </div>
          
          {error && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 'var(--radius-sm)',
              color: '#ef4444', 
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'rgba(34, 197, 94, 0.1)', 
              border: '1px solid rgba(34, 197, 94, 0.2)',
              borderRadius: 'var(--radius-sm)',
              color: '#4ade80', 
              textAlign: 'center'
            }}>
              {success}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
