import { getChatGPTUser } from "@/app/chatgpt-auth";
import { hasOrganizerAccess } from "@/lib/organization-db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ authenticated: false, role: "GUEST", name: "" });
  }

  if (user.isTest) {
    const role = user.testRole === "SUPER_ADMIN" ? "SUPER_ADMIN" : "STUDENT";
    return Response.json({ authenticated: true, role, name: user.displayName, isTest: true });
  }

  const role = await hasOrganizerAccess(user) ? "ORGANIZER" : "STUDENT";
  return Response.json({ authenticated: true, role, name: user.displayName, isTest: false });
}
