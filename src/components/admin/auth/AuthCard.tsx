import { LockKeyhole } from 'lucide-react';

export const authInputStyle =
  'w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-[#005831] focus:border-transparent outline-none';
export const authLabelStyle = 'block text-sm font-bold text-slate-700 mb-1.5';
export const authButtonStyle =
  'w-full bg-[#005831] hover:bg-[#004626] disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors';

export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="min-h-[70vh] bg-slate-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="w-12 h-12 rounded-xl bg-green-50 text-[#005831] flex items-center justify-center mb-5">
          <LockKeyhole size={24} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-slate-600 mt-1 mb-6">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}
