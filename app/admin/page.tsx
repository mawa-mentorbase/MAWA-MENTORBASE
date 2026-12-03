import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Admin | MA'WA MentorBase", robots: { index: false, follow: false } };

export default async function AdminPage() {
  return <AdminDashboard initialAuthenticated={await isAdminAuthenticated()} />;
}
