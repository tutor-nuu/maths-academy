import { createStorage } from './storage.js';

const PROFILE_KEY = 'maths-academy.profiles';

export function createProfiles(driver) {
  let state = { version: 1, active: null, items: [] };
  let available = true;
  let warning = '';
  try {
    const raw = driver.getItem(PROFILE_KEY);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (saved?.version !== 1 || !Array.isArray(saved.items) || !saved.items.every(item =>
        typeof item?.id === 'string' && /^[0-9a-f-]{36}$/.test(item.id) && typeof item.name === 'string'
      ) || (saved.active !== null && !saved.items.some(item => item.id === saved.active))) {
        throw new Error('Invalid profile data');
      }
      state = saved;
    }
  } catch {
    available = false;
    warning = 'Saved profiles could not be opened. Guest practice is available.';
  }

  function store(next) {
    if (!available) throw new Error(warning);
    try {
      driver.setItem(PROFILE_KEY, JSON.stringify(next));
    } catch {
      throw new Error('This browser could not save the profile change.');
    }
    state = next;
  }

  return {
    warning,
    list: () => structuredClone(state.items),
    active: () => state.active,
    progress: () => createStorage(driver, state.active ? `maths-academy.progress.${state.active}` : undefined),
    add(nickname) {
      const name = nickname.trim();
      if (!name || name.length > 24) throw new Error('Enter a nickname between 1 and 24 characters.');
      if (state.items.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        throw new Error('That nickname is already in use on this device.');
      }
      const id = crypto.randomUUID();
      store({ ...state, active: id, items: [...state.items, { id, name }] });
    },
    select(id) {
      if (id !== null && !state.items.some(item => item.id === id)) throw new Error('Profile unavailable.');
      store({ ...state, active: id });
    },
  };
}
