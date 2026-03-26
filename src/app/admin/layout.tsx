// src/app/admin/layout.tsx
import { AdminSidebar, MobileSidebar } from "@/components/admin/AdminSidebar";
import { Separator } from "@/components/ui/separator";
import AuthProvider from "@/components/AuthProvider";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col space-y-6 !bg-white !text-gray-900">
        <style>{`
          #admin-layout * {
            --background: 0 0% 100%;
            --foreground: 0 0% 3.6%;
            --card: 0 0% 100%;
            --card-foreground: 0 0% 3.6%;
            --popover: 0 0% 100%;
            --popover-foreground: 0 0% 3.6%;
            --primary: 0 0% 9%;
            --primary-foreground: 0 0% 98%;
            --secondary: 0 0% 96.1%;
            --secondary-foreground: 0 0% 9%;
            --muted: 0 0% 89.1%;
            --muted-foreground: 0 0% 45.9%;
            --accent: 180 71.2% 55.3%;
            --accent-foreground: 0 0% 90%;
            --destructive: 0 84.2% 60.2%;
            --destructive-foreground: 0 0% 98%;
            --border: 0 0% 89.1%;
            --input: 0 0% 89.1%;
            --ring: 0 0% 3.6%;
          }
        `}</style>
        <div id="admin-layout" className="flex min-h-screen flex-col space-y-6 bg-white">
          <header className="sticky top-0 z-40 border-b bg-white border-gray-200">
            <div className="container flex h-16 items-center justify-between py-4 pl-4 md:pl-8">
               <div className="flex items-center gap-4 md:hidden">
                <MobileSidebar />
                <div className="font-bold text-gray-900">Admin Dashboard</div>
              </div>
              <div className="font-bold text-lg md:text-xl hidden md:block text-gray-900">
                Admin Dashboard
              </div>
              <div className="flex items-center gap-4">
                 {/* Add user menu or logout here later */}
              </div>
            </div>
          </header>
          <div className="container flex-1 items-start md:grid md:grid-cols-[220px_minmax(0,1fr)] md:gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 pb-8 pl-4 md:pl-8 pr-4 md:pr-8">
            <aside className="fixed top-14 z-30 -ml-2 hidden h-[calc(100vh-3.5rem)] w-full shrink-0 md:sticky md:block overflow-y-auto border-r border-gray-200 pr-4 bg-white">
              <AdminSidebar className="h-full py-6 pr-2" />
            </aside>
            <main className="relative py-6 lg:gap-10 lg:py-8 w-full bg-white">
              <div className="mx-auto w-full min-w-0">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}

