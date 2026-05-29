import React from 'react';
import { useApp, today } from '../context/AppContext';
import { t } from '../i18n';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

function RingProgress({ value, max, color, size = 80, stroke = 8, label, sub }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  const dash = pct * circ;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
      </svg>
      <div style={{ textAlign: 'center', marginTop: -4 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{label}</div>
        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{sub}</div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, unit, color, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: 'var(--card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '20px',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'border-color 0.2s, transform 0.2s',
      display: 'flex', flexDirection: 'column', gap: 8,
    }}
      onMouseEnter={e => { if(onClick) { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-head)', color }}>{value}<span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text2)', marginLeft: 4 }}>{unit}</span></div>
      <div style={{ fontSize: 13, color: 'var(--text2)' }}>{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const { state, dispatch } = useApp();
  const tr = t[state.lang];
  const d = today();

  const todayMeals = state.meals[d] || [];
  const totalCal = todayMeals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalProtein = todayMeals.reduce((s, m) => s + (m.protein || 0), 0);
  const goal = state.profile.goal || 2000;
  const water = state.water[d] || 0;
  const sleep = state.sleep[d]?.hours || 0;
  const workoutsDone = (state.workouts[d] || []).filter(w => w.done).length;
  const totalWorkouts = (state.workouts[d] || []).length;

  // Last 7 days data
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (6 - i));
    const dk = dt.toISOString().split('T')[0];
    const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    return {
      day: dayNames[dt.getDay()],
      calories: (state.meals[dk] || []).reduce((s, m) => s + (m.calories || 0), 0),
      water: state.water[dk] || 0,
      sleep: state.sleep[dk]?.hours || 0,
    };
  });

  const remaining = Math.max(0, goal - totalCal);

  return (
    <div style={{ animation: 'fadeUp 0.4s ease' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4 }}>
          {new Date().toLocaleDateString(state.lang === 'uz' ? 'uz-UZ' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 28, fontWeight: 800 }}>
          {state.lang === 'uz' ? `Salom${state.profile.name ? ', ' + state.profile.name : ''} 👋` : `Hey${state.profile.name ? ', ' + state.profile.name : ''} 👋`}
        </h1>
      </div>

      {/* Profile setup prompt */}
      {!state.profile.name && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(124,111,255,0.15), rgba(34,211,160,0.1))',
          border: '1px solid rgba(124,111,255,0.3)',
          borderRadius: 'var(--radius)',
          padding: '16px 20px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 2 }}>
              {state.lang === 'uz' ? '⚡ Profilingizni to\'ldiring' : '⚡ Complete your profile'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>
              {state.lang === 'uz' ? 'BMI va maqsadlaringiz uchun' : 'For BMI and personalized goals'}
            </div>
          </div>
          <button className="btn-primary" onClick={() => dispatch({ type: 'SET_TAB', payload: 'bmi' })} style={{ whiteSpace: 'nowrap' }}>
            {state.lang === 'uz' ? 'To\'ldirish' : 'Set up'}
          </button>
        </div>
      )}

      {/* Rings row */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '24px', marginBottom: 20, display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-around' }}>
        <RingProgress value={totalCal} max={goal} color="var(--accent)" size={90} label={`${totalCal}`} sub={tr.kcal} />
        <RingProgress value={water} max={8} color="var(--blue)" size={90} label={`${water}/8`} sub={tr.glasses} />
        <RingProgress value={sleep} max={8} color="var(--pink)" size={90} label={`${sleep}`} sub={tr.hrs} />
        <RingProgress value={workoutsDone} max={Math.max(totalWorkouts, 1)} color="var(--green)" size={90} label={`${workoutsDone}/${totalWorkouts}`} sub={tr.done} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-head)', color: 'var(--orange)' }}>{totalProtein}<span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text2)' }}>g</span></div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{tr.protein}</div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard icon="🔥" label={tr.consumed} value={totalCal} unit={tr.kcal} color="var(--orange)" onClick={() => dispatch({ type: 'SET_TAB', payload: 'nutrition' })} />
        <StatCard icon="🎯" label={tr.remaining} value={remaining} unit={tr.kcal} color="var(--green)" onClick={() => dispatch({ type: 'SET_TAB', payload: 'nutrition' })} />
        <StatCard icon="💧" label={tr.water} value={water} unit={tr.glasses} color="var(--blue)" onClick={() => dispatch({ type: 'SET_TAB', payload: 'water' })} />
        <StatCard icon="😴" label={tr.sleep} value={sleep} unit={tr.hrs} color="var(--pink)" onClick={() => dispatch({ type: 'SET_TAB', payload: 'sleep' })} />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text2)' }}>{tr.weekly_calories}</div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={last7}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="calories" stroke="var(--accent)" strokeWidth={2} fill="url(#calGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text2)' }}>{tr.weekly_sleep}</div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={last7} barSize={18}>
              <XAxis dataKey="day" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide domain={[0, 10]} />
              <Tooltip contentStyle={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="sleep" fill="var(--pink)" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
