import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import {
  isAdminConfigured,
  isRequestAdminAuthenticated,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kurucu Smoke Test Paneli",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const adminConfigured = isAdminConfigured();
  const authenticated = adminConfigured
    ? await isRequestAdminAuthenticated()
    : false;

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-[1180px] px-4 sm:px-6 py-10 sm:py-14">
        <AdminDashboard
          initialAuthenticated={authenticated}
          adminConfigured={adminConfigured}
        />
      </main>
      <Footer />
    </>
  );
}
