import type { Metadata } from "next";
import { getServerEnv } from "@/config/env";
import { isAdminAuthenticated } from "@/services/admin-auth";
import { AdminClient } from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "Internal Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const env = getServerEnv();
  const authed = env.adminConfigured ? await isAdminAuthenticated() : false;
  return (
    <AdminClient
      initialAuthenticated={authed}
      adminConfigured={env.adminConfigured}
    />
  );
}
