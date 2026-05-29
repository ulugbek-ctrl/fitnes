import React, { useState, useEffect, useRef } from 'react';
import { useApp, today } from '../context/AppContext';
import { t } from '../i18n';

const EXERCISE_LIST = [
  { name: 'Push-ups', icon: '💪' }, { name: 'Pull-ups', icon: '🏋️' },
  { name: 'Squats', icon: '🦵' }, { name: 'Plank', icon: '🧘' },
  { name: 'Deadlift', icon: '🏋️‍♂️' }, { name: 'Bench Press', icon: '💪' },
  { name: 'Running', icon: '🏃' }, { name: 'Cycling', icon: '🚴' },
  { name: 'Burpees', icon: '🔥' }, { name: 'Jump rope', icon: '🤸' },
];

function Timer() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (running) { ref.current = setInterval(() => setSeconds(s => s + 1), 1000); }
    else clearInterval(ref.current);
    return () => clearInterval(ref.current);
  }, [running]);

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  return (
    <div style={{ background: 'var(--bg3)', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
      <div style={{ fontSize: 13, color: 'var(--text3)' }}>⏱️ {running ? 'Running...' : 'Stopped'}</div>
      <div style={{ fontFamily: 'var(--font-head)', fontSize: 28, fontWeight: 800, color: running ? 'var(--green)' : 'var(--text2)', flex: 1, letterSpacing: 2 }}>{fmt(seconds)}</div>
      <button className="btn-primary" onClick={() => setRunning(r => !r)} style={{ background: running ? 'var(--orange)' : 'var(--green)', minWidth: 80 }}>
        {running ? '⏸ Pause' : '▶ Start'}
      </button>
      <button className="btn-ghost" onClick={() => { setRunning(false); setSeconds(0); }} style={{ padding: '10px 14px' }}>↺</button>
    </div>
  );
}

export default function Workout() {
  const { state, dispatch } = useApp();
  const tr = t[state.lang];
  const d = today();
  const workouts = state.workouts[d] || [];

  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: '', sets: '3', reps: '10', weight: '' });

  const addWorkout = () => {
    if (!form.name) return;
    const setsArr = Array.from({ length: +form.sets || 1 }, () => ({ reps: +form.reps || 10, weight: +form.weight || 0 }));
    dispatch({ type: 'ADD_WORKOUT', date: d, payload: { id: Date.now(), name: form.name, sets: setsArr, done: false } });
    setForm({ name: '', sets: '3', reps: '10', weight: '' });
    setShow(false);
  };

  const doneCount = workouts.filter(w => w.done).length;

  return (
    <div style={{ animation: 'fadeUp 0.4s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800 }}>💪 {tr.workout}</h2>
        <button className="btn-primary" onClick={() => setShow(true)}>+ {tr.add_workout}</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: tr.done, value: doneCount, unit: '', color: 'var(--green)' },
          { label: state.lang === 'uz' ? 'Jami mashq' : 'Total', value: workouts.length, unit: '', color: 'var(--accent2)' },
          { label: state.lang === 'uz' ? 'Bajarilish %' : 'Completion', value: workouts.length ? Math.round(doneCount/workouts.length*100) : 0, unit: '%', color: 'var(--orange)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: 16 }}>
            <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'var(--font-head)', color: s.color }}>{s.value}{s.unit}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Timer */}
      <Timer />

      {/* Quick exercises */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 600, marginBottom: 10 }}>⚡ {state.lang === 'uz' ? 'Tez qo\'shish' : 'Quick Add'}</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {EXERCISE_LIST.map(ex => (
            <button key={ex.name} onClick={() => dispatch({ type: 'ADD_WORKOUT', date: d, payload: { id: Date.now(), name: ex.name, sets: [{reps:10,weight:0},{reps:10,weight:0},{reps:10,weight:0}], done: false } })}
              style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 12px', fontSize: 12, color: 'var(--text2)', cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.color='var(--accent2)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text2)'; }}
            >{ex.icon} {ex.name}</button>
          ))}
        </div>
      </div>

      {/* Workout list */}
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 12 }}>{tr.workouts_today}</div>
      {workouts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>🏋️ {tr.no_workouts}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {workouts.map(w => (
            <div key={w.id} style={{
              background: 'var(--card)', border: `1px solid ${w.done ? 'rgba(34,211,160,0.3)' : 'var(--border)'}`,
              borderRadius: 12, padding: '16px 18px',
              transition: 'border-color 0.3s',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <button onClick={() => dispatch({ type: 'TOGGLE_WORKOUT', date: d, id: w.id })}
                  style={{ width: 24, height: 24, borderRadius: 6, border: `2px solid ${w.done ? 'var(--green)' : 'var(--border2)'}`, background: w.done ? 'var(--green)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                  {w.done && <span style={{ color: '#000', fontSize: 14, fontWeight: 700 }}>✓</span>}
                </button>
                <span style={{ fontWeight: 600, flex: 1, textDecoration: w.done ? 'line-through' : 'none', color: w.done ? 'var(--text3)' : 'var(--text)' }}>{w.name}</span>
                <button onClick={() => dispatch({ type: 'DELETE_WORKOUT', date: d, id: w.id })}
                  style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 18, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text3)'}
                >×</button>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {w.sets.map((s, i) => (
                  <div key={i} style={{ background: 'var(--bg3)', borderRadius: 6, padding: '5px 10px', fontSize: 12, color: 'var(--text2)' }}>
                    {tr.set} {i+1}: <b>{s.reps} reps</b>{s.weight > 0 && <span> @ {s.weight}kg</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {show && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 16 }}>
          <div style={{ background: 'var(--card2)', borderRadius: 'var(--radius)', padding: 28, width: '100%', maxWidth: 400, border: '1px solid var(--border2)' }}>
            <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 20 }}>💪 {tr.add_workout}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label>{tr.name}</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Push-ups, Squat..." /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div><label>{tr.sets}</label><input type="number" value={form.sets} onChange={e => setForm({...form, sets: e.target.value})} placeholder="3" /></div>
                <div><label>{tr.reps}</label><input type="number" value={form.reps} onChange={e => setForm({...form, reps: e.target.value})} placeholder="10" /></div>
                <div><label>kg</label><input type="number" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} placeholder="0" /></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn-ghost" onClick={() => setShow(false)} style={{ flex: 1 }}>{tr.cancel}</button>
              <button className="btn-primary" onClick={addWorkout} style={{ flex: 1 }}>{tr.add}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
