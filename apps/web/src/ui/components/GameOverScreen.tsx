'use client';

interface GameOverScreenProps {
  reason: string;
  score: number;
  totalPassengers: number;
  onUpload: () => void;
  onMenu: () => void;
  uploading: boolean;
  uploadResult?: { rank?: number; error?: string };
}

export function GameOverScreen({
  reason, score, totalPassengers, onUpload, onMenu, uploading, uploadResult,
}: GameOverScreenProps) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(10,14,23,0.92)', fontFamily: 'monospace',
      zIndex: 100,
    }}>
      <div style={{
        background: '#0d1117', border: '1px solid #243447',
        padding: '2rem 3rem', borderRadius: '6px', textAlign: 'center',
        minWidth: '320px',
      }}>
        <h2 style={{ color: '#ff3366', marginBottom: '0.5rem' }}>GAME OVER</h2>
        <p style={{ color: '#586e75', fontSize: '0.85rem' }}>{reason}</p>

        <div style={{ margin: '1.5rem 0', borderTop: '1px solid #243447', paddingTop: '1rem' }}>
          <div style={{ color: '#586e75', fontSize: '0.8rem' }}>FINAL SCORE</div>
          <div style={{ color: '#4ecdc4', fontSize: '2rem', fontWeight: 'bold' }}>
            {score.toLocaleString()}
          </div>
          <div style={{ color: '#586e75', fontSize: '0.8rem', marginTop: '0.5rem' }}>
            Total Passengers: {totalPassengers.toLocaleString()}
          </div>
        </div>

        {uploadResult?.rank && (
          <p style={{ color: '#ffe66d', margin: '0.5rem 0' }}>
            Rank #{uploadResult.rank}
          </p>
        )}
        {uploadResult?.error && (
          <p style={{ color: '#ff3366', margin: '0.5rem 0', fontSize: '0.85rem' }}>
            {uploadResult.error}
          </p>
        )}

        <div style={{ display: 'flex', gap: '8px', marginTop: '1.5rem', justifyContent: 'center' }}>
          <button onClick={onUpload} disabled={uploading} style={{
            ...btnBase,
            background: uploading ? '#243447' : '#1a2332',
            color: '#4ecdc4', border: '1px solid #4ecdc4',
          }}>
            {uploading ? 'UPLOADING...' : 'SUBMIT SCORE'}
          </button>
          <button onClick={onMenu} style={{
            ...btnBase,
            background: '#1a2332', color: '#586e75',
            border: '1px solid #243447',
          }}>
            MENU
          </button>
        </div>
      </div>
    </div>
  );
}

const btnBase: React.CSSProperties = {
  padding: '8px 20px', fontFamily: 'monospace', fontSize: '0.9rem',
  cursor: 'pointer',
};
