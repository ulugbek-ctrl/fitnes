import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Workout from './components/Workout';
import Nutrition from './components/Nutrition';
import Water from './components/Water';
import Sleep from './components/Sleep';
import BMI from './components/BMI';
import './index.css';

function AppInner() {
  const { state } = useApp();

  const pages = {
    dashboard: <Dashboard />,
    workout: <Workout />,
    nutrition: <Nutrition />,
    water: <Water />,
    sleep: <Sleep />,
    bmi: <BMI />,
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar />
      <main style={{
        marginLeft: 220,
        flex: 1,
        padding: '32px 36px',
        minHeight: '100vh',
        maxWidth: 900,
      }}>
        {pages[state.activeTab] || <Dashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
