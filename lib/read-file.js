import { post } from './supabase.js';

// Sends a screenshot or PDF to Gemini and returns its text
export async function readFile(file) {
  if (file.size > 3 * 1024 * 1024) throw new Error('Choose a file under 3 MB.');
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('Could not open the file.'));
    reader.readAsDataURL(file);
  });
  return (await post('/api/read', { mimeType: file.type, data })).text;
}
