// Deadlines are stored in this browser only
export const load = () => { try { return JSON.parse(localStorage.getItem('cg-tasks')) || []; } catch { return []; } };
export const save = tasks => { try { localStorage.setItem('cg-tasks', JSON.stringify(tasks)); } catch {} };
export const addTask = (name, due) => save([...load(), { id: Date.now(), name, due, done: false }]);
