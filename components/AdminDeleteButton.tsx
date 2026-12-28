'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export default function AdminDeleteButton({ endpoint, label = 'حذف' }: { endpoint: string; label?: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false);
  async function remove() { if (!window.confirm('هل أنت متأكد من الحذف؟')) return; setBusy(true); const response = await fetch(endpoint, { method: 'DELETE' }); setBusy(false); if (!response.ok) return window.alert('تعذر تنفيذ الحذف'); router.refresh(); }
  return <button type="button" className="button danger" onClick={remove} disabled={busy}>{busy ? 'جارٍ الحذف…' : label}</button>;
}
