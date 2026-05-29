import React, { useState } from 'react';
import { useApp, today } from '../context/AppContext';
import { t } from '../i18n';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Sleep() {
  const { state, dispatch } = useApp();
  const tr = t[state.lang];
  const d = today();
  const sleep = state.sleep[d] || { hours: 0, quality: '', bedtime: '', wakeup: '' };

  const [form, setForm] = useState({ hours: sleep.hours || '', quality: sleep.quality || 'good', bedtime: sleep.bedtime || '', wakeup: sleep.wakeup || '' });

  const save = () => {
    dispatch({ type: 'SET_SLEEP', date: d, payload: { ...form, hours: +form.hours } });
  };

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (6 - i));
    const dk = dt.toISOString().split('T')[0];
    const sl = state.sleep[dk] || {};
    return { day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dt.getDay()], hours: sl.hours || 0, quality: sl.quality || '' };
  });

  const avg = last7.filter(d => d.hours > 0).reduce((s, d, _, a) => s + d.hours / a.length, 0);

  const qualityColors = { excellent: 'var(--green)', good: 'var(--blue)', ok: 'var(--yellow)', poor: 'var(--red)' };
  const qualityEmoji = { excellent: '🌟', good: '😊', ok: '😐', poor: '😴' };

  return (
    <div style={{ animation: 'fadeUp 0.4s ease' }}>
      <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, marginBottom: 24 }}>😴 {tr.sleep}</h2>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: state.lang === 'uz' ? 'Bugun' : 'Tonight', value: sleep.hours || 0, unit: tr.hrs, color: 'var(--pink)' },
          { label: state.lang === 'uz' ? '7 kunlik o\'rtacha' : '7-day avg', value: avg.toFixed(1), unit: tr.hrs, color: 'var(--accent2)' },
          { label: state.lang === 'uz' ? 'Sifat' : 'Quality', value: sleep.quality ? qualityEmoji[sleep.quality] : '—', unit: '', color: qualityColors[sleep.quality] || 'var(--text2)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: 16 }}>
            <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'var(--font-head)', color: s.color }}>{s.value}<span style={{ fontSize: 13, fontWeight: 400, marginLeft: 2, color: 'var(--text2)' }}>{s.unit}</span></div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Log sleep */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📝 {state.lang === 'uz' ? 'Bugungi uyquni kiriting' : 'Log Tonight\'s Sleep'}</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          <div>
            <label>{tr.bedtime}</label>
            <input type="time" value={form.bedtime} onChange={e => setForm({...form, bedtime: e.target.value})} />
          </div>
          <div>
            <label>{tr.wakeup}</label>
            <input type="time" value={form.wakeup} onChange={e => setForm({...form, wakeup: e.target.value})} />
          </div>
          <div>
            <label>{tr.sleep_hours}</label>
            <input type="number" min={0} max={24} step={0.5} value={form.hours} onChange={e => setForm({...form, hours: e.target.value})} placeholder="7.5" />
          </div>
          <div>
            <label>{tr.sleep_quality}</label>
            <select value={form.quality} onChange={e => setForm({...form, quality: e.target.value})}>
              <option value="excellent">{qualityEmoji.excellent} {tr.excellent}</option>
              <option value="good">{qualityEmoji.good} {tr.good}</option>
              <option value="ok">{qualityEmoji.ok} {tr.ok}</option>
              <option value="poor">{qualityEmoji.poor} {tr.poor}</option>
            </select>
          </div>
        </div>
        <button className="btn-primary" onClick={save} style={{ width: '100%' }}>{tr.save}</button>
      </div>

      {/* Chart */}
      <div className="card">
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 16 }}>{tr.weekly_sleep}</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={last7} barSize={22}>
            <XAxis dataKey="day" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 10]} hide />
            <Tooltip
              contentStyle={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
              formatter={(v) => [`${v} hrs`, 'Sleep']}
            />
            <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
              {last7.map((entry, index) => (
                <Cell key={index} fill={entry.hours >= 7 ? 'var(--pink)' : entry.hours >= 5 ? 'rgba(244,114,182,0.5)' : 'rgba(244,114,182,0.25)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        {/* Recommended line indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 12, color: 'var(--text3)' }}>
          <div style={{ width: 20, height: 2, background: 'var(--pink)', borderRadius: 1 }} />
          {state.lang === 'uz' ? 'Tavsiya: 7–9 soat' : 'Recommended: 7–9 hours'}
        </div>
      </div>
    </div>
  );
}
