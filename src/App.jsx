import { useState } from 'react';
import { Scissors, Link, ArrowRightLeft, BarChart2 } from 'lucide-react';
import ShortenTab from './components/ShortenTab';
import DashboardTab from './components/DashboardTab';
import UnlockTab from './components/UnlockTab';

function App() {
  const [activeTab, setActiveTab] = useState('shorten');

  // Simple routing for the unlock page
  const urlParams = new URLSearchParams(window.location.search);
  const unlockCode = urlParams.get('unlock');

  if (unlockCode) {
    return <UnlockTab code={unlockCode} />;
  }

  return (
    <div className="container">
      <header className="glass-header">
        <h1>
          <Scissors size={40} className="text-accent" />
          snip.ly
        </h1>
        <p>Shorten, share, and track your links in one place</p>
      </header>

      <main>
        <div className="tabs-container">
          <button 
            className={`tab-button ${activeTab === 'shorten' ? 'active' : ''}`}
            onClick={() => setActiveTab('shorten')}
          >
            <Link size={18} />
            Shorten
          </button>
          <button 
            className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart2 size={18} />
            Analytics
          </button>
        </div>

        {activeTab === 'shorten' && <ShortenTab />}
        {activeTab === 'dashboard' && <DashboardTab />}
      </main>
      
      <footer style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        <p>snip.ly is now powered by a Node.js API and SQLite database.</p>
      </footer>
    </div>
  );
}

export default App;
