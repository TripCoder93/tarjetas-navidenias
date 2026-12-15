import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/admin/AdminNav';
import { getAdminSessionFromCookies } from '@/lib/auth/session';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuthed = await getAdminSessionFromCookies();
  if (!isAuthed) {
    redirect('/admin/login');
  }

  return (
    <div className="bg-midnight-glow min-h-screen text-[#FDF8F0]">
      <AdminNav />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
