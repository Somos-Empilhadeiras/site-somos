import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/auth/LoginForm';
import { getCurrentAdmin } from '@/lib/auth';

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect('/admin');
  return <LoginForm />;
}
