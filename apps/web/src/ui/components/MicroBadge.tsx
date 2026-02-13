'use client';

import { useEffect, useState } from 'react';

interface Badge {
  id: string;
  text: string;
  color: string;
}

interface MicroBadgeProps {
  consecutiveSurplus: number;
  totalPassengers: number;
  maxPassengerRecord: number;
}

export function MicroBadge({ consecutiveSurplus, totalPassengers, maxPassengerRecord }: MicroBadgeProps) {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [shown, setShown] = useState<Set<string>>(new Set());

  useEffect(() => {
    const newBadges: Badge[] = [];

    if (consecutiveSurplus >= 3 && !shown.has('surplus3')) {
      newBadges.push({ id: 'surplus3', text: 'SURPLUS x3', color: '#4ecdc4' });
      setShown((s) => new Set(s).add('surplus3'));
    }
    if (consecutiveSurplus >= 10 && !shown.has('surplus10')) {
      newBadges.push({ id: 'surplus10', text: 'SURPLUS x10', color: '#ffe66d' });
      setShown((s) => new Set(s).add('surplus10'));
    }
    if (totalPassengers > maxPassengerRecord && maxPassengerRecord > 0 && !shown.has('newrecord')) {
      newBadges.push({ id: 'newrecord', text: 'NEW RECORD', color: '#f472b6' });
      setShown((s) => new Set(s).add('newrecord'));
    }

    if (newBadges.length > 0) {
      setBadges((b) => [...b, ...newBadges]);
      // Auto-remove after 3 seconds
      setTimeout(() => {
        setBadges((b) => b.filter((badge) => !newBadges.some((n) => n.id === badge.id)));
      }, 3000);
    }
  }, [consecutiveSurplus, totalPassengers, maxPassengerRecord, shown]);

  if (badges.length === 0) return null;

  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
      display: 'flex', flexDirection: 'column', gap: '8px', pointerEvents: 'none',
      zIndex: 50,
    }}>
      {badges.map((badge) => (
        <div key={badge.id} style={{
          background: 'rgba(13,17,23,0.9)', border: `1px solid ${badge.color}`,
          color: badge.color, padding: '8px 24px', borderRadius: '4px',
          fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 'bold',
          textAlign: 'center',
          animation: 'fadeInOut 3s ease-in-out',
        }}>
          {badge.text}
        </div>
      ))}
    </div>
  );
}
