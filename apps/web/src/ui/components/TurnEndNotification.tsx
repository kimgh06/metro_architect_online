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
      right: '8px',
      pointerEvents: 'none',
      zIndex: 100,
      opacity: visible ? 1 : 0,
      transform: `translateY(${visible ? '0' : '-20px'})`,
      transition: 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out',
    }}>
      <div style={{
        background: 'rgba(13,17,23,0.92)',
        border: `1px solid ${isProfit ? '#4ecdc4' : '#ff6b6b'}`,
        borderRadius: '4px',
        padding: '8px 12px',
        fontFamily: 'monospace',
        minWidth: '180px',
      }}>
        {/* Header */}
        <div style={{
          fontSize: '0.7rem',
          color: '#586e75',
          marginBottom: '6px',
          letterSpacing: '0.5px',
        }}>
          TURN {data.turnNumber}
        </div>

        {/* Revenue */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '4px',
          fontSize: '0.75rem',
        }}>
          <span style={{ color: '#7d8590' }}>Revenue</span>
          <span style={{ color: '#4ecdc4' }}>
            +${(data.revenue / 1000).toFixed(1)}k
          </span>
        </div>

        {/* Maintenance */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '6px',
          fontSize: '0.75rem',
        }}>
          <span style={{ color: '#7d8590' }}>Maint</span>
          <span style={{ color: '#ff6b6b' }}>
            -${(data.maintenance / 1000).toFixed(1)}k
          </span>
        </div>

        {/* Divider */}
        <div style={{
          height: '1px',
          background: '#243447',
          marginBottom: '6px',
        }} />

        {/* Profit */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.8rem',
        }}>
          <span style={{ color: '#e6edf3', fontWeight: 'bold' }}>
            {isProfit ? 'SURPLUS' : 'DEFICIT'}
          </span>
          <span style={{
            color: isProfit ? '#4ecdc4' : '#ff6b6b',
            fontWeight: 'bold',
            fontSize: '0.85rem',
          }}>
            {isProfit ? '+' : '-'}${(Math.abs(data.profit) / 1000).toFixed(1)}k
          </span>
        </div>
      </div>
    </div>
  );
}
