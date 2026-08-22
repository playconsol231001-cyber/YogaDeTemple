const values = new Map();

export default {
  getItem: key => Promise.resolve(values.get(key) || null),
  setItem: (key, value) => { values.set(key, value); return Promise.resolve(); },
  removeItem: key => { values.delete(key); return Promise.resolve(); },
  clear: () => { values.clear(); return Promise.resolve(); },
};