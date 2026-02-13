'use client';

import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2701';

interface LeaderboardEntry {
  rank: number;
  playerName: string;
  score: number;
  submittedAt: string;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // First get active season
        const seasonRes = await fetch(`${API_URL}/seasons/active`);
        if (!seasonRes.ok) { setLoading(false); return; }
        const season = await seasonRes.json();

        const res = await fetch(`${API_URL}/leaderboard/${season.id}`);
        if (res.ok) {
          const data = await res.json();
          setEntries(data.entries);
        }
      } catch { /* ignore */ }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div style={{
      maxWidth: '700px', margin: '0 auto', padding: '2rem',
      fontFamily: 'monospace',
    }}>
      <h1 style={{ color: '#4ecdc4' }}>LEADERBOARD</h1>
      <a href="/" style={{ color: '#586e75' }}>Back to Menu</a>

      {loading && <p style={{ color: '#586e75' }}>Loading...</p>}

      {!loading && entries.length === 0 && (
        <p style={{ color: '#586e75', marginTop: '2rem' }}>No scores yet.</p>
      )}

      {entries.length > 0 && (
        <table style={{ width: '100%', marginTop: '2rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #243447' }}>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Player</th>
              <th style={thStyle}>Score</th>
              <th style={thStyle}>Date</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.rank} style={{ borderBottom: '1px solid #1a2332' }}>
                <td style={tdStyle}>{e.rank}</td>
                <td style={tdStyle}>{e.playerName}</td>
                <td style={{ ...tdStyle, color: '#4ecdc4' }}>{e.score.toLocaleString()}</td>
                <td style={{ ...tdStyle, color: '#586e75' }}>
                  {new Date(e.submittedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '0.5rem', color: '#586e75',
};
const tdStyle: React.CSSProperties = {
  padding: '0.5rem',
};
