import { redirect } from 'next/navigation';
import AdminPanel from '@/components/admin/AdminPanel';
import { getCurrentAdmin } from '@/lib/auth';

export default async function AdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin/login');
  if (admin.mustChangePassword) redirect('/admin/trocar-senha');
  return <AdminPanel email={admin.email} />;
}
