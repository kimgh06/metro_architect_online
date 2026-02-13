'use client';

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2701';

export default function MainMenu() {
  const [screen, setScreen] = useState<'menu' | 'login' | 'register'>('menu');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleAuth(mode: 'login' | 'register') {
    setError('');
    try {
      const res = await fetch(`${API_URL}/players/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message || 'Failed');
        return;
      }
      const data = await res.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('playerName', name);
      window.location.href = '/game';
    } catch {
      setError('Connection failed');
    }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100vh', fontFamily: 'monospace',
    }}>
      <h1 style={{ color: '#4ecdc4', fontSize: '2.5rem', marginBottom: '0.5rem' }}>
        METRO ARCHITECT
      </h1>
      <p style={{ color: '#586e75', marginBottom: '3rem' }}>Railway Operation Management</p>

      {screen === 'menu' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button onClick={() => setScreen('login')} style={btnStyle}>LOGIN</button>
          <button onClick={() => setScreen('register')} style={btnStyle}>REGISTER</button>
          <a href="/leaderboard" style={{ ...btnStyle, textAlign: 'center', textDecoration: 'none' }}>
            LEADERBOARD
          </a>
        </div>
      )}

      {(screen === 'login' || screen === 'register') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '280px' }}>
          <input
            placeholder="Name" value={name} onChange={(e) => setName(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="Password" type="password" value={password}
            onChange={(e) => setPassword(e.target.value)} style={inputStyle}
          />
          {error && <p style={{ color: '#ff3366', margin: 0, fontSize: '0.85rem' }}>{error}</p>}
          <button onClick={() => handleAuth(screen)} style={btnStyle}>
            {screen === 'login' ? 'LOGIN' : 'REGISTER'}
          </button>
          <button onClick={() => setScreen('menu')} style={{ ...btnStyle, background: 'transparent', border: '1px solid #243447' }}>
            BACK
          </button>
        </div>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  background: '#1a2332',
  color: '#4ecdc4',
  border: '1px solid #4ecdc4',
  padding: '0.75rem 2rem',
  fontSize: '1rem',
  fontFamily: 'monospace',
  cursor: 'pointer',
  transition: 'background 0.15s',
};

const inputStyle: React.CSSProperties = {
  background: '#0d1117',
  color: '#e6edf3',
  border: '1px solid #243447',
  padding: '0.75rem',
  fontSize: '1rem',
  fontFamily: 'monospace',
  outline: 'none',
};
