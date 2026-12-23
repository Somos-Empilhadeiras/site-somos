import { redirect } from 'next/navigation';
import ChangePasswordForm from '@/components/admin/auth/ChangePasswordForm';
import { getCurrentAdmin } from '@/lib/auth';

export default async function ChangePasswordPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin/login');
  return <ChangePasswordForm required={admin.mustChangePassword} />;
}
