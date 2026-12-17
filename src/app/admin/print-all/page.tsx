import { db } from "@/db";
import { guests } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth-session";
import { redirect } from "next/navigation";
import BulkPrintCards from "@/components/bulk-print-cards";

export const dynamic = "force-dynamic";

type SearchParams = {
  params: Promise<Record<string, string>>;
  searchParams: Promise<{ filter?: string }>;
};

export default async function PrintAllPage({ searchParams }: SearchParams) {
    try {
        await requireAdmin();
    } catch (error) {
        return redirect("/admin");
    }

    const { filter } = await searchParams;
    const pendingOnly = filter === "pending";

    const allGuests = await db
    .select({
        id: guests.id,
        name: guests.name,
        partySize: guests.partySize,
        inviteCode: guests.inviteCode,
        phone: guests.phone,
        email: guests.email,
        notes: guests.notes,
        checkedIn: guests.checkedIn,
    })
    .from(guests)
    .where(pendingOnly ? eq(guests.checkedIn,false) : undefined)
    .orderBy(guests.name)

    return <BulkPrintCards guests={allGuests} pendingOnly={pendingOnly} />
}
