import AdminSidebar from "@/components/admin/AdminSidebar";
import { getAdminOrRedirect } from "@/lib/supabase/admin";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // First line of defence; each page and action checks again.
  await getAdminOrRedirect();

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-14">
      <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
        <aside>
          <AdminSidebar />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
