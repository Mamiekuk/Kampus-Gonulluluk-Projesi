import { redirect } from "next/navigation";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import HomePage from "@/components/home-page";

export const dynamic = "force-dynamic";

export default async function EntryPage() {
  const user = await getChatGPTUser();

  if (!user) {
    redirect("/giris");
  }

  return <HomePage />;
}
