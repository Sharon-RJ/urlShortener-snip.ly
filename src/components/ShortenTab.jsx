import { useState } from 'react';
import { Link2, Copy, Check, ExternalLink, Shield, Calendar, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { addLink } from '../utils/storage';

export default function ShortenTab() {
  const [longUrl, setLongUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // Now stores the entire newLink object
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Advanced feature toggles
  const [showCustomAlias, setShowCustomAlias] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showExpiration, setShowExpiration] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);

  // Advanced inputs
  const [password, setPassword] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!longUrl) {
      setError('Please enter a valid URL');
      return;
    }
    
    setIsLoading(true);

    try {
      // Basic URL validation
      new URL(longUrl.startsWith('http') ? longUrl : `https://${longUrl}`);
      
      const formattedUrl = longUrl.startsWith('http') ? longUrl : `https://${longUrl}`;
      
      // Convert expiration datetime-local to timestamp
      const expirationTimestamp = expiresAt ? new Date(expiresAt).getTime() : null;

      const newLink = await addLink(
        formattedUrl, 
        showCustomAlias ? alias : null,
        showPassword ? password : null,
        showExpiration ? expirationTimestamp : null
      );
      
      // Store the QR code intent in the result object for rendering later
      setResult({ ...newLink, showQrCode });
      setLongUrl('');
      setAlias('');
      setPassword('');
      setExpiresAt('');
    } catch (err) {
      setError(err.message === 'Alias already exists' ? err.message : 'Invalid URL');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(`short.ly/${result.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTestLink = () => {
    if (result) {
      window.open(`http://localhost:3000/${result.id}`, '_blank');
    }
  };

  return (
    <div className="content-area">
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Destination URL</label>
            <div className="input-prefix">
              <Link2 size={20} />
              <input 
                type="text" 
                placeholder="https://example.com/very/long/path" 
                value={longUrl}
                onChange={(e) => setLongUrl(e.target.value)}
              />
            </div>
          </div>

          {/* Advanced Features Grid */}
          <div className="features-grid" style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            margin: '2rem 0'
          }}>
            <button type="button" className={`feature-card ${showCustomAlias ? 'active' : ''}`} onClick={() => setShowCustomAlias(!showCustomAlias)}>
              <Link2 size={24} />
              <span>Custom Link</span>
            </button>
            <button type="button" className={`feature-card ${showPassword ? 'active' : ''}`} onClick={() => setShowPassword(!showPassword)}>
              <Shield size={24} />
              <span>Password Protection</span>
            </button>
            <button type="button" className={`feature-card ${showExpiration ? 'active' : ''}`} onClick={() => setShowExpiration(!showExpiration)}>
              <Calendar size={24} />
              <span>Set Expiration</span>
            </button>
            <button type="button" className={`feature-card ${showQrCode ? 'active' : ''}`} onClick={() => setShowQrCode(!showQrCode)}>
              <QrCode size={24} />
              <span>Generate QR Code</span>
            </button>
          </div>

          {/* Advanced Inputs */}
          {showCustomAlias && (
            <div className="form-group">
              <label>Custom Alias</label>
              <div className="input-prefix">
                <span>short.ly/</span>
                <input 
                  type="text" 
                  placeholder="my-link" 
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  pattern="[a-zA-Z0-9-]*"
                  title="Only letters, numbers, and hyphens"
                />
              </div>
            </div>
          )}

          {showPassword && (
            <div className="form-group">
              <label>Password</label>
              <div className="input-prefix">
                <Shield size={20} />
                <input 
                  type="password" 
                  placeholder="Enter a secure password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {showExpiration && (
            <div className="form-group">
              <label>Expiration Date & Time</label>
              <div className="input-prefix">
                <Calendar size={20} />
                <input 
                  type="datetime-local" 
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
            <button type="submit" className="primary" disabled={isLoading} style={{ width: '100%', maxWidth: '300px' }}>
              {isLoading ? 'Shortening...' : 'Shorten'}
            </button>
          </div>
          
          {error && <p style={{ color: '#ef4444', marginTop: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>{error}</p>}
        </form>

        {result && (
          <div className="result-card">
            <p style={{ color: 'var(--text-muted)' }}>Your short link is ready!</p>
            <div className="short-url">short.ly/{result.id}</div>
            
            {result.showQrCode && (
              <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', display: 'inline-block', margin: '1rem 0' }}>
                <QRCodeCanvas value={`http://localhost:3000/${result.id}`} size={128} />
              </div>
            )}
            
            <div className="result-actions">
              <button className="secondary" onClick={handleCopy}>
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button 
                className="secondary" 
                onClick={handleTestLink}
                style={{ background: 'var(--accent)', borderColor: 'var(--accent)', color: 'white' }}
              >
                <ExternalLink size={18} />
                Test Link
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
