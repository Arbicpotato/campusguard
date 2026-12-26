'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { listReports } from '../../lib/reports.js';

// Approved student reports about the company that was just checked
export default function CompanyReports({ company }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    setItems([]);
    if (company) listReports(company).then(setItems).catch(() => {});
  }, [company]);
  return (
    <div className="card">
      <h3>Student reports</h3>
      {items.length === 0 ? <p>No approved reports for this company. That does not mean it is safe.</p>
        : <ul>{items.map(r => <li key={r.id}>{r.details}</li>)}</ul>}
      <Link href={`/reports?company=${encodeURIComponent(company || '')}`}>Report this company</Link>
    </div>
  );
}
