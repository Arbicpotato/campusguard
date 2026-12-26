import { supabase } from './supabase.js';

const check = ({ data, error }) => { if (error) throw new Error('Could not reach the database. Try again.'); return data; };

export const load = async () => check(await supabase.from('tasks').select('*').order('due'));
export const addTask = async (name, due) => check(await supabase.from('tasks').insert({ name: name.slice(0, 200), due }));
export const setDone = async (id, done) => check(await supabase.from('tasks').update({ done }).eq('id', id));
export const removeTask = async id => check(await supabase.from('tasks').delete().eq('id', id));
