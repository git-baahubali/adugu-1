import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Nav from "./Nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // If Supabase isn't configured yet, send the user to /login, which shows
  // a setup hint instead of crashing with a server error.
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Proxy already gates this, but double-check so pages can assume a user.
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-dvh">
      <Nav />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
