const KEY = 'maths-academy.progress';
const VERSION = 1;

export function createStorage(driver, key = KEY) {
  let data = { version: VERSION, theme: 'light' };
  let warning = '';
  let preserveExisting = false;
  try {
    const raw = driver.getItem(key);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (saved?.version !== VERSION || !['light', 'dark'].includes(saved.theme)) {
        throw new Error('Unsupported settings');
      }
      data = saved;
    }
  } catch {
    warning = 'Saved settings could not be read. Changes apply to this visit only.';
    preserveExisting = true;
  }
  return {
    read: () => structuredClone(data),
    get warning() { return warning; },
    update(changes) {
      data = { ...data, ...changes, version: VERSION };
      if (!preserveExisting) {
        try {
          driver.setItem(key, JSON.stringify(data));
        } catch {
          warning = 'This browser could not save changes. They apply to this visit only.';
        }
      }
    },
  };
}
