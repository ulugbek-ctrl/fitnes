import React from 'react';
import { useApp, today } from '../context/AppContext';
import { t } from '../i18n';

export default function Water() {
  const { state, dispatch } = useApp();
  const tr = t[state.lang];
  const d = today();
  const glasses = state.water[d] || 0;
  const goal = 8;
  const pct = Math.min(glasses / goal, 1);

  const set = (v) => dispatch({ type: 'SET_WATER', date: d, payload: Math.max(0, Math.min(v, 20)) });

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (6 - i));
    const dk = dt.toISOString().split('T')[0];
    return { day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dt.getDay()], val: state.water[dk] || 0 };
  });

  return (
    <div style={{ animation: 'fadeUp 0.4s ease' }}>
      <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, marginBottom: 24 }}>💧 {tr.water}</h2>

      {/* Big visual */}
      <div className="card" style={{ textAlign: 'center', marginBottom: 20, padding: '36px 24px' }}>
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: 24 }}>
          <svg width={160} height={220} viewBox="0 0 160 220">
            {/* Bottle outline */}
            <path d="M60 20 L60 40 Q40 55 40 80 L40 180 Q40 200 80 200 Q120 200 120 180 L120 80 Q120 55 100 40 L100 20 Z"
              fill="rgba(96,165,250,0.08)" stroke="rgba(96,165,250,0.3)" strokeWidth="2" />
            {/* Water fill */}
            <clipPath id="bottleClip">
              <path d="M60 20 L60 40 Q40 55 40 80 L40 180 Q40 200 80 200 Q120 200 120 180 L120 80 Q120 55 100 40 L100 20 Z" />
            </clipPath>
            <rect x={40} y={200 - (pct * 160)} width={80} height={pct * 160}
              fill="url(#waterGrad)" clipPath="url(#bottleClip)"
              style={{ transition: 'y 0.6s ease, height 0.6s ease' }} />
            <defs>
              <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(96,165,250,0.9)" />
                <stop offset="100%" stopColor="rgba(59,130,246,0.7)" />
              </linearGradient>
            </defs>
            {/* Cap */}
            <rect x={65} y={10} width={30} height={18} rx={4} fill="rgba(96,165,250,0.4)" />
          </svg>
        </div>

        <div style={{ fontSize: 52, fontWeight: 800, fontFamily: 'var(--font-head)', color: 'var(--blue)' }}>{glasses}</div>
        <div style={{ fontSize: 16, color: 'var(--text2)', marginBottom: 6 }}>/ {goal} {tr.glasses}</div>
        <div style={{ fontSize: 13, color: 'var(--text3)' }}>{tr.water_goal}</div>
        <div style={{ fontSize: 13, color: 'var(--blue)', marginTop: 4 }}>≈ {glasses * 250} ml</div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginTop: 28 }}>
          <button onClick={() => set(glasses - 1)} style={{
            width: 48, height: 48, borderRadius: '50%', border: '2px solid var(--border2)',
            background: 'var(--bg3)', color: 'var(--text)', fontSize: 24, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--red)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border2)'}
          >−</button>

          <button onClick={() => set(glasses + 1)} style={{
            width: 64, height: 64, borderRadius: '50%', border: 'none',
            background: 'linear-gradient(135deg, var(--blue), #3b82f6)',
            color: 'white', fontSize: 28, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(96,165,250,0.4)', transition: 'transform 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >+</button>

          <button onClick={() => set(glasses - 1)} style={{ opacity: 0, pointerEvents: 'none', width: 48 }} />
        </div>
      </div>

      {/* 7-day history */}
      <div className="card">
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 14 }}>
          {state.lang === 'uz' ? '📅 Haftalik ko\'rinish' : '📅 Weekly View'}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', height: 80 }}>
          {last7.map((item, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: '100%', background: item.val >= goal ? 'var(--blue)' : 'rgba(96,165,250,0.3)',
                borderRadius: '6px 6px 0 0',
                height: `${Math.max((item.val / goal) * 60, 4)}px`,
                transition: 'height 0.4s ease',
              }} />
              <div style={{ fontSize: 10, color: 'var(--text3)' }}>{item.day}</div>
              <div style={{ fontSize: 10, color: item.val >= goal ? 'var(--blue)' : 'var(--text3)', fontWeight: 600 }}>{item.val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
