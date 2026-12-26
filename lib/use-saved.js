import { useEffect } from 'react';
import { supabase } from './supabase.js';

// Reopens a past check when the address has ?from=<history id>
export function useSaved(restore) {
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('from');
    if (id) supabase.from('activity').select('data').eq('id', id).maybeSingle()
      .then(({ data }) => data?.data && restore(data.data));
  }, []);
}
