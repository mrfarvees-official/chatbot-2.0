import Sidebar from "@/features/sidebar/components/sidebar";
import AdminLoading from "./loading";
import { isParent, requireAuth } from "@/features/auth/server/guards";
import { Suspense, type ReactNode } from "react";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AuthenticatedAdmin>{children}</AuthenticatedAdmin>
    </Suspense>
  );
}

async function AdminSidebar() {
  return <Sidebar parent={await isParent()} />;
}

async function AuthenticatedAdmin({ children }: { children: ReactNode }) {
  await requireAuth();

  return (
    <main className="flex min-h-0 flex-1 w-full overflow-hidden bg-gray-50 dark:bg-slate-950">
      <Suspense fallback={<aside className="min-w-52 border-r border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900" />}>
        <AdminSidebar />
      </Suspense>

      <div className="min-w-0 flex-1 overflow-y-auto p-3 sm:p-6">
        <Suspense fallback={<AdminLoading />}>
          {children}
        </Suspense>
      </div>
    </main>
  );
}
