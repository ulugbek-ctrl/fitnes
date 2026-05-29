import React, { useState } from 'react';
import { useApp, today } from '../context/AppContext';
import { t } from '../i18n';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

function BMIGauge({ bmi }) {
  const clamp = Math.min(Math.max(bmi, 10), 40);
  const pct = (clamp - 10) / 30;
  const angle = -135 + pct * 270;

  const getColor = (b) => {
    if (b < 18.5) return 'var(--blue)';
    if (b < 25) return 'var(--green)';
    if (b < 30) return 'var(--yellow)';
    return 'var(--red)';
  };

  return (
    <div style={{ position: 'relative', width: 180, height: 110, margin: '0 auto' }}>
      <svg width={180} height={110} viewBox="0 0 180 110">
        {/* Track arcs */}
        {[
          { color: '#3b82f6', d: 'M20,100 A80,80 0 0,1 60,27' },
          { color: '#22d3a0', d: 'M60,27 A80,80 0 0,1 120,27' },
          { color: '#fbbf24', d: 'M120,27 A80,80 0 0,1 160,100' },
        ].map((arc, i) => (
          <path key={i} d={arc.d} fill="none" stroke={arc.color} strokeWidth={12} strokeLinecap="round" opacity={0.3} />
        ))}
        {/* Needle */}
        <g transform={`rotate(${angle}, 90, 100)`}>
          <line x1={90} y1={100} x2={90} y2={30} stroke={getColor(bmi)} strokeWidth={3} strokeLinecap="round" />
          <circle cx={90} cy={100} r={7} fill={getColor(bmi)} />
        </g>
        {/* Labels */}
        {[['Thin',16,106],['OK',88,22],['Over',160,106]].map(([lbl,x,y]) => (
          <text key={lbl} x={x} y={y} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize={9}>{lbl}</text>
        ))}
      </svg>
      <div style={{ textAlign: 'center', marginTop: -8 }}>
        <div style={{ fontSize: 36, fontWeight: 800, fontFamily: 'var(--font-head)', color: getColor(bmi) }}>{bmi.toFixed(1)}</div>
      </div>
    </div>
  );
}

export default function BMI() {
  const { state, dispatch } = useApp();
  const tr = t[state.lang];
  const d = today();

  const [profile, setProfile] = useState({ ...state.profile });
  const [newWeight, setNewWeight] = useState('');

  const save = () => {
    dispatch({ type: 'SET_PROFILE', payload: profile });
  };

  const addWeight = () => {
    if (!newWeight) return;
    dispatch({ type: 'ADD_WEIGHT', payload: { date: d, weight: +newWeight } });
    setNewWeight('');
  };

  const bmi = profile.weight && profile.height
    ? (profile.weight / ((profile.height / 100) ** 2))
    : null;

  const getBMILabel = (b) => {
    if (b < 18.5) return { label: tr.underweight, color: 'var(--blue)' };
    if (b < 25) return { label: tr.normal, color: 'var(--green)' };
    if (b < 30) return { label: tr.overweight, color: 'var(--yellow)' };
    return { label: tr.obese, color: 'var(--red)' };
  };

  const weightChartData = state.weights.slice(-14).map(w => ({ ...w, dateLabel: w.date.slice(5) }));

  return (
    <div style={{ animation: 'fadeUp 0.4s ease' }}>
      <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, marginBottom: 24 }}>⚖️ {tr.bmi}</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        {/* Profile form */}
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text2)' }}>👤 {tr.profile}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div><label>{tr.your_name}</label><input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} placeholder="Ism..." /></div>
            <div><label>{tr.age}</label><input type="number" value={profile.age} onChange={e => setProfile({...profile, age: e.target.value})} placeholder="25" /></div>
            <div><label>{tr.height}</label><input type="number" value={profile.height} onChange={e => setProfile({...profile, height: e.target.value})} placeholder="175" /></div>
            <div><label>{tr.weight_kg}</label><input type="number" value={profile.weight} onChange={e => setProfile({...profile, weight: e.target.value})} placeholder="70" /></div>
            <div><label>{tr.calorie_goal} (kcal)</label><input type="number" value={profile.goal} onChange={e => setProfile({...profile, goal: +e.target.value})} placeholder="2000" /></div>
            <button className="btn-primary" onClick={save}>{tr.save}</button>
          </div>
        </div>

        {/* BMI result */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          {bmi ? (
            <>
              <BMIGauge bmi={bmi} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: getBMILabel(bmi).color }}>{getBMILabel(bmi).label}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>
                  {state.lang === 'uz' ? 'Normal vazn:' : 'Normal weight:'} {(18.5 * (profile.height/100)**2).toFixed(0)}–{(24.9 * (profile.height/100)**2).toFixed(0)} kg
                </div>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
              {state.lang === 'uz' ? '👈 Bo\'y va vazningizni kiriting' : '👈 Enter height & weight'}
            </div>
          )}
        </div>
      </div>

      {/* Weight tracking */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>{tr.weight_history}</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="number" value={newWeight} onChange={e => setNewWeight(e.target.value)} placeholder="70 kg" style={{ width: 90 }} />
            <button className="btn-primary" onClick={addWeight} style={{ whiteSpace: 'nowrap' }}>+ {tr.add}</button>
          </div>
        </div>

        {weightChartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={weightChartData}>
              <XAxis dataKey="dateLabel" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
              <Tooltip contentStyle={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => [`${v} kg`]} />
              <Line type="monotone" dataKey="weight" stroke="var(--green)" strokeWidth={2.5} dot={{ fill: 'var(--green)', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)', fontSize: 13 }}>
            {state.lang === 'uz' ? 'Kamida 2 ta vazn qo\'shing' : 'Add at least 2 weight entries to see chart'}
          </div>
        )}

        {/* Recent entries */}
        {state.weights.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {[...state.weights].reverse().slice(0, 6).map(w => (
              <div key={w.date} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '6px 12px', fontSize: 12 }}>
                <span style={{ color: 'var(--text3)' }}>{w.date.slice(5)}</span>
                <span style={{ color: 'var(--green)', fontWeight: 700, marginLeft: 6 }}>{w.weight} kg</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
