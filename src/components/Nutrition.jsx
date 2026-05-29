import React, { useState } from 'react';
import { useApp, today } from '../context/AppContext';
import { t } from '../i18n';

const QUICK_FOODS = [
  { name: 'Osh (Plov)', calories: 520, protein: 18, fat: 20, carbs: 65 },
  { name: 'Non (1 bo\'lak)', calories: 80, protein: 3, fat: 1, carbs: 15 },
  { name: 'Tuxum (1 dona)', calories: 78, protein: 6, fat: 5, carbs: 1 },
  { name: 'Chicken breast', calories: 165, protein: 31, fat: 4, carbs: 0 },
  { name: 'Banana', calories: 89, protein: 1, fat: 0, carbs: 23 },
  { name: 'Yogurt', calories: 100, protein: 10, fat: 3, carbs: 10 },
  { name: 'Rice (100g)', calories: 130, protein: 3, fat: 0, carbs: 28 },
  { name: 'Apple', calories: 52, protein: 0, fat: 0, carbs: 14 },
];

export default function Nutrition() {
  const { state, dispatch } = useApp();
  const tr = t[state.lang];
  const d = today();
  const meals = state.meals[d] || [];
  const goal = state.profile.goal || 2000;

  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: '', calories: '', protein: '', fat: '', carbs: '' });

  const totalCal = meals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalProtein = meals.reduce((s, m) => s + (m.protein || 0), 0);
  const totalFat = meals.reduce((s, m) => s + (m.fat || 0), 0);
  const totalCarbs = meals.reduce((s, m) => s + (m.carbs || 0), 0);
  const pct = Math.min((totalCal / goal) * 100, 100);

  const addMeal = () => {
    if (!form.name || !form.calories) return;
    dispatch({
      type: 'ADD_MEAL', date: d,
      payload: { id: Date.now(), time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), ...form, calories: +form.calories, protein: +form.protein || 0, fat: +form.fat || 0, carbs: +form.carbs || 0 }
    });
    setForm({ name: '', calories: '', protein: '', fat: '', carbs: '' });
    setShow(false);
  };

  const quickAdd = (food) => {
    dispatch({ type: 'ADD_MEAL', date: d, payload: { id: Date.now(), time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), ...food } });
  };

  const macroColor = { protein: 'var(--blue)', fat: 'var(--orange)', carbs: 'var(--green)' };

  return (
    <div style={{ animation: 'fadeUp 0.4s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800 }}>🥗 {tr.nutrition}</h2>
        <button className="btn-primary" onClick={() => setShow(true)}>+ {tr.add_meal}</button>
      </div>

      {/* Progress bar */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <span style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-head)', color: 'var(--accent2)' }}>{totalCal}</span>
            <span style={{ fontSize: 14, color: 'var(--text2)', marginLeft: 6 }}>/ {goal} {tr.kcal}</span>
          </div>
          <div style={{ fontSize: 14, color: 'var(--green)' }}>{tr.remaining}: <b>{Math.max(0, goal - totalCal)} {tr.kcal}</b></div>
        </div>
        <div style={{ height: 10, background: 'var(--bg3)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: pct > 95 ? 'var(--red)' : 'linear-gradient(90deg, var(--accent), var(--green))', borderRadius: 99, transition: 'width 0.6s ease' }} />
        </div>
        {/* Macros */}
        <div style={{ display: 'flex', gap: 20, marginTop: 16, flexWrap: 'wrap' }}>
          {['protein','fat','carbs'].map(macro => (
            <div key={macro} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: macroColor[macro] }} />
              <span style={{ fontSize: 13, color: 'var(--text2)' }}>{tr[macro]}: <b style={{ color: macroColor[macro] }}>{macro === 'protein' ? totalProtein : macro === 'fat' ? totalFat : totalCarbs}{tr.g}</b></span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick add */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 600, marginBottom: 10 }}>
          {state.lang === 'uz' ? '⚡ Tez qo\'shish' : '⚡ Quick Add'}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {QUICK_FOODS.map(food => (
            <button key={food.name} onClick={() => quickAdd(food)} style={{
              background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8,
              padding: '7px 12px', fontSize: 12, color: 'var(--text2)', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green)'; e.currentTarget.style.color = 'var(--green)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text2)'; }}
            >
              {food.name} <span style={{ opacity: 0.6 }}>({food.calories} kcal)</span>
            </button>
          ))}
        </div>
      </div>

      {/* Meals list */}
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 12 }}>{tr.meals_today}</div>
        {meals.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>🍽️ {tr.no_meals}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {meals.map(meal => (
              <div key={meal.id} style={{
                background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12,
                padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 16,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 3 }}>{meal.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>{meal.time} &bull; {meal.protein}g protein &bull; {meal.fat}g fat &bull; {meal.carbs}g carbs</div>
                </div>
                <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--accent2)', fontFamily: 'var(--font-head)' }}>{meal.calories} <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text3)' }}>kcal</span></div>
                <button onClick={() => dispatch({ type: 'DELETE_MEAL', date: d, id: meal.id })}
                  style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 18, cursor: 'pointer', padding: 4, lineHeight: 1 }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text3)'}
                >×</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {show && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 16 }}>
          <div style={{ background: 'var(--card2)', borderRadius: 'var(--radius)', padding: 28, width: '100%', maxWidth: 420, border: '1px solid var(--border2)' }}>
            <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 20 }}>🥗 {tr.add_meal}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label>{tr.name}</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder={state.lang === 'uz' ? 'Masalan: Osh' : 'e.g. Salad'} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label>{tr.calories} (kcal)</label><input type="number" value={form.calories} onChange={e => setForm({...form, calories: e.target.value})} placeholder="0" /></div>
                <div><label>{tr.protein} (g)</label><input type="number" value={form.protein} onChange={e => setForm({...form, protein: e.target.value})} placeholder="0" /></div>
                <div><label>{tr.fat} (g)</label><input type="number" value={form.fat} onChange={e => setForm({...form, fat: e.target.value})} placeholder="0" /></div>
                <div><label>{tr.carbs} (g)</label><input type="number" value={form.carbs} onChange={e => setForm({...form, carbs: e.target.value})} placeholder="0" /></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn-ghost" onClick={() => setShow(false)} style={{ flex: 1 }}>{tr.cancel}</button>
              <button className="btn-primary" onClick={addMeal} style={{ flex: 1 }}>{tr.add}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
