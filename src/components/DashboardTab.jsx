import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trash2, AlertTriangle, RefreshCw } from 'lucide-react';
import { getStats, deleteLink, clearAllClicks, clearAllLinks } from '../utils/storage';

export default function DashboardTab() {
  const [links, setLinks] = useState([]);
  const [clicks, setClicks] = useState([]);
  const [stats, setStats] = useState({ totalLinks: 0, totalClicks: 0, clicksToday: 0 });
  const [chartData, setChartData] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const { urls, clicks } = await getStats();
      
      setLinks(urls);
      setClicks(clicks);

      // Calculate stats
      const today = new Date().setHours(0, 0, 0, 0);
      const clicksToday = clicks.filter(c => c.timestamp >= today).length;

      setStats({
        totalLinks: urls.length,
        totalClicks: clicks.length,
        clicksToday
      });

      // Prepare chart data (top 5 links)
      const clickCounts = {};
      clicks.forEach(c => {
        clickCounts[c.linkId] = (clickCounts[c.linkId] || 0) + 1;
      });

      const data = urls.map(link => ({
        name: link.id,
        clicks: clickCounts[link.id] || 0
      }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5);

      setChartData(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Since we now use a backend, cross-tab storage events won't work perfectly without polling or WebSockets.
    // For now, load on mount.
    return () => {};
  }, []);

  const handleDeleteLink = async (id) => {
    if (window.confirm(`Are you sure you want to delete short.ly/${id}?`)) {
      await deleteLink(id);
      loadData();
    }
  };

  const handleClearClicks = async () => {
    if (window.confirm('Are you sure you want to clear all click data? This cannot be undone.')) {
      await clearAllClicks();
      loadData();
    }
  };

  const handleClearLinks = async () => {
    if (window.confirm('Are you sure you want to delete ALL links and clicks? This cannot be undone.')) {
      await clearAllLinks();
      loadData();
    }
  };

  const getLinkClickCount = (id) => clicks.filter(c => c.linkId === id).length;
  
  const getLastClick = (id) => {
    const linkClicks = clicks.filter(c => c.linkId === id).sort((a, b) => b.timestamp - a.timestamp);
    if (linkClicks.length === 0) return 'Never';
    
    const date = new Date(linkClicks[0].timestamp);
    return date.toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="content-area glass-panel empty-state">
        <RefreshCw size={48} className="spin-animation" style={{ opacity: 0.5, marginBottom: '1rem' }} />
        <h2>Loading Analytics...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="content-area glass-panel empty-state">
        <AlertTriangle size={48} style={{ color: '#ef4444' }} />
        <h2>Error</h2>
        <p style={{ marginTop: '0.5rem', color: '#ef4444' }}>{error}</p>
      </div>
    );
  }

  if (links.length === 0) {
    return (
      <div className="content-area glass-panel empty-state">
        <AlertTriangle size={48} />
        <h2>No Links Yet</h2>
        <p style={{ marginTop: '0.5rem' }}>Create some short links first to see your analytics.</p>
      </div>
    );
  }

  return (
    <div className="content-area">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="glass-panel stat-card">
          <h3>Total Links</h3>
          <p className="text-accent">{stats.totalLinks}</p>
        </div>
        <div className="glass-panel stat-card">
          <h3>Total Clicks</h3>
          <p>{stats.totalClicks}</p>
        </div>
        <div className="glass-panel stat-card">
          <h3>Clicks Today</h3>
          <p>{stats.clicksToday}</p>
        </div>
      </div>

      {/* Chart */}
      {stats.totalClicks > 0 && (
        <div className="glass-panel chart-container">
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Top Performing Links</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip 
                cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                contentStyle={{ background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: '8px' }}
              />
              <Bar dataKey="clicks" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#8b5cf6' : '#3b82f6'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Data Table */}
      <div className="glass-panel">
        <div className="flex-between" style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ color: 'var(--text-muted)' }}>All Links</h3>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="secondary danger" onClick={handleClearClicks} disabled={stats.totalClicks === 0}>
              <RefreshCw size={16} />
              Clear Clicks
            </button>
            <button className="secondary danger" onClick={handleClearLinks} disabled={stats.totalLinks === 0}>
              <Trash2 size={16} />
              Clear All Links
            </button>
          </div>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Short Link</th>
                <th>Destination</th>
                <th>Created</th>
                <th>Clicks</th>
                <th>Last Clicked</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {links.map(link => (
                <tr key={link.id}>
                  <td className="text-accent" style={{ fontWeight: 500 }}>short.ly/{link.id}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={link.originalUrl}>
                    {link.originalUrl}
                  </td>
                  <td>{new Date(link.createdAt).toLocaleDateString()}</td>
                  <td>{getLinkClickCount(link.id)}</td>
                  <td>{getLastClick(link.id)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="action-btn" onClick={() => handleDeleteLink(link.id)} title="Delete Link">
                      <Trash2 size={18} />
                    </button>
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
