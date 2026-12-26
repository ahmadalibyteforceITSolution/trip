import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { fetchAgencyDashboardData, fetchStaffSession } from "@/lib/api";
import { AgencyWorkspace } from "@/components/AgencyWorkspace";

export const dynamic = "force-dynamic";

export default async function AgencyPage() {
  const cookieHeader = (await headers()).get("cookie") || "";
  const session = await fetchStaffSession(cookieHeader);

  if (!session.authenticated || !session.email) {
    redirect("/agency/login");
  }

  const data = await fetchAgencyDashboardData(cookieHeader);

  return (
    <AgencyWorkspace
      staffEmail={session.email}
      initialPackages={data.packages}
      initialCreators={data.creators}
      initialEnquiries={data.enquiries}
      initialBookings={data.bookings}
    />
  );
}
