import { supabase } from './supabase.js';

const hide = s => s.trim().replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[hidden]'); // no Aadhaar-like numbers
const approved = () => supabase.from('reports').select('id,company,details,created_at').eq('approved', true).order('created_at', { ascending: false });

export async function listReports(company) {
  const query = company ? approved().ilike('company', company.replace(/[%_\\]/g, '\\$&')) : approved();
  const { data, error } = await query.limit(50);
  if (error) throw new Error('Could not load reports.');
  return data;
}

export async function addReport(company, details) {
  const { error } = await supabase.from('reports').insert({ company: hide(company), details: hide(details) });
  if (error) throw new Error('Could not send the report. Try again.');
}
