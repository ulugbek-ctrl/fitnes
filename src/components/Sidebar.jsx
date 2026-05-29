import React from 'react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

const tabs = [
  { key: 'dashboard', icon: '📊' },
  { key: 'workout',   icon: '💪' },
  { key: 'nutrition', icon: '🥗' },
  { key: 'water',     icon: '💧' },
  { key: 'sleep',     icon: '😴' },
  { key: 'bmi',       icon: '⚖️' },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const tr = t[state.lang];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={styles.logoIcon}>⚡</span>
        <span style={styles.logoText}>{tr.app_name}</span>
      </div>

      <nav style={styles.nav}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            style={{
              ...styles.navItem,
              ...(state.activeTab === tab.key ? styles.navItemActive : {})
            }}
            onClick={() => dispatch({ type: 'SET_TAB', payload: tab.key })}
          >
            <span style={styles.navIcon}>{tab.icon}</span>
            <span style={styles.navLabel}>{tr[tab.key]}</span>
            {state.activeTab === tab.key && <span style={styles.navDot} />}
          </button>
        ))}
      </nav>

      <div style={styles.langToggle}>
        {['uz', 'en'].map(l => (
          <button
            key={l}
            style={{ ...styles.langBtn, ...(state.lang === l ? styles.langBtnActive : {}) }}
            onClick={() => dispatch({ type: 'SET_LANG', payload: l })}
          >
            {l === 'uz' ? '🇺🇿 UZ' : '🇬🇧 EN'}
          </button>
        ))}
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 220,
    minHeight: '100vh',
    background: 'var(--bg2)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    position: 'fixed',
    top: 0, left: 0, bottom: 0,
    zIndex: 100,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 36,
    paddingLeft: 8,
  },
  logoIcon: { fontSize: 28 },
  logoText: {
    fontFamily: 'var(--font-head)',
    fontWeight: 800,
    fontSize: 20,
    background: 'linear-gradient(135deg, var(--accent2), var(--green))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  nav: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '11px 14px',
    borderRadius: 12,
    border: 'none',
    background: 'transparent',
    color: 'var(--text2)',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
    textAlign: 'left',
    position: 'relative',
  },
  navItemActive: {
    background: 'rgba(124,111,255,0.15)',
    color: 'var(--accent2)',
    fontWeight: 600,
  },
  navIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  navLabel: { flex: 1 },
  navDot: {
    width: 6, height: 6,
    borderRadius: '50%',
    background: 'var(--accent)',
  },
  langToggle: {
    display: 'flex',
    gap: 8,
    marginTop: 24,
  },
  langBtn: {
    flex: 1,
    padding: '8px 0',
    borderRadius: 8,
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text2)',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  langBtnActive: {
    background: 'rgba(124,111,255,0.2)',
    borderColor: 'var(--accent)',
    color: 'var(--accent2)',
  },
};
