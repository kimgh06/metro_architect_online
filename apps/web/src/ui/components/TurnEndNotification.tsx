'use client';

import { useEffect, useState } from 'react';

interface TurnEndData {
  turnNumber: number;
  revenue: number;
  maintenance: number;
  profit: number;
}

interface TurnEndNotificationProps {
  data: TurnEndData | null;
  onDismiss: () => void;
}

export function TurnEndNotification({ data, onDismiss }: TurnEndNotificationProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (data) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onDismiss, 300); // Wait for fade-out animation
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [data, onDismiss]);

  if (!data) return null;

  const isProfit = data.profit >= 0;

  return (
    <div style={{
      position: 'absolute',
      top: '8px',
      left: '50%',
      transform: `translateX(-50%) translateY(${visible ? '0' : '-20px'})`,
      pointerEvents: 'none',
      zIndex: 100,
      opacity: visible ? 1 : 0,
      transition: 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out',
    }}>
      <div style={{
        background: 'rgba(13,17,23,0.92)',
        border: `1px solid ${isProfit ? '#4ecdc4' : '#ff6b6b'}`,
        borderRadius: '4px',
        padding: '8px 16px',
        fontFamily: 'monospace',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        fontSize: '0.8rem',
      }}>
        {/* Turn number */}
        <span style={{
          color: '#586e75',
          fontSize: '0.7rem',
          letterSpacing: '0.5px',
        }}>
          TURN {data.turnNumber}
        </span>

        {/* Divider */}
        <div style={{
          width: '1px',
          height: '16px',
          background: '#243447',
        }} />

        {/* Revenue */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: '#7d8590', fontSize: '0.75rem' }}>Revenue</span>
          <span style={{ color: '#4ecdc4', fontSize: '0.8rem' }}>
            +${(data.revenue / 1000).toFixed(1)}k
          </span>
        </div>

        {/* Maintenance */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: '#7d8590', fontSize: '0.75rem' }}>Maint</span>
          <span style={{ color: '#ff6b6b', fontSize: '0.8rem' }}>
            -${(data.maintenance / 1000).toFixed(1)}k
          </span>
        </div>

        {/* Divider */}
        <div style={{
          width: '1px',
          height: '16px',
          background: '#243447',
        }} />

        {/* Profit */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#e6edf3', fontWeight: 'bold', fontSize: '0.8rem' }}>
            {isProfit ? 'SURPLUS' : 'DEFICIT'}
          </span>
          <span style={{
            color: isProfit ? '#4ecdc4' : '#ff6b6b',
            fontWeight: 'bold',
            fontSize: '0.9rem',
          }}>
            {isProfit ? '+' : '-'}${(Math.abs(data.profit) / 1000).toFixed(1)}k
          </span>
        </div>
      </div>
    </div>
  );
}
