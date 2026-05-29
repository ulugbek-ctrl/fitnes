import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const today = () => new Date().toISOString().split('T')[0];

const initialState = {
  lang: 'uz',
  activeTab: 'dashboard',
  profile: { name: '', weight: '', height: '', age: '', goal: 2000 },
  meals: {},       // { "2024-01-01": [{id, name, calories, protein, fat, carbs, time}] }
  workouts: {},    // { "2024-01-01": [{id, name, sets:[{reps,weight}], done}] }
  water: {},       // { "2024-01-01": number (glasses) }
  sleep: {},       // { "2024-01-01": {hours, quality, bedtime, wakeup} }
  weights: [],     // [{date, weight}]
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LANG': return { ...state, lang: action.payload };
    case 'SET_TAB': return { ...state, activeTab: action.payload };
    case 'SET_PROFILE': return { ...state, profile: { ...state.profile, ...action.payload } };

    case 'ADD_MEAL': {
      const d = action.date || today();
      const meals = state.meals[d] || [];
      return { ...state, meals: { ...state.meals, [d]: [...meals, action.payload] } };
    }
    case 'DELETE_MEAL': {
      const d = action.date || today();
      const meals = (state.meals[d] || []).filter(m => m.id !== action.id);
      return { ...state, meals: { ...state.meals, [d]: meals } };
    }

    case 'ADD_WORKOUT': {
      const d = action.date || today();
      const workouts = state.workouts[d] || [];
      return { ...state, workouts: { ...state.workouts, [d]: [...workouts, action.payload] } };
    }
    case 'DELETE_WORKOUT': {
      const d = action.date || today();
      const workouts = (state.workouts[d] || []).filter(w => w.id !== action.id);
      return { ...state, workouts: { ...state.workouts, [d]: workouts } };
    }
    case 'TOGGLE_WORKOUT': {
      const d = action.date || today();
      const workouts = (state.workouts[d] || []).map(w =>
        w.id === action.id ? { ...w, done: !w.done } : w
      );
      return { ...state, workouts: { ...state.workouts, [d]: workouts } };
    }

    case 'SET_WATER': {
      const d = action.date || today();
      return { ...state, water: { ...state.water, [d]: action.payload } };
    }

    case 'SET_SLEEP': {
      const d = action.date || today();
      return { ...state, sleep: { ...state.sleep, [d]: action.payload } };
    }

    case 'ADD_WEIGHT':
      return { ...state, weights: [...state.weights.filter(w => w.date !== action.payload.date), action.payload].sort((a,b) => a.date.localeCompare(b.date)) };

    default: return state;
  }
}

export function AppProvider({ children }) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem('fitlife_state')) || {}; } catch { return {}; } })();
  const [state, dispatch] = useReducer(reducer, { ...initialState, ...saved });

  useEffect(() => {
    localStorage.setItem('fitlife_state', JSON.stringify(state));
  }, [state]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
export { today };
