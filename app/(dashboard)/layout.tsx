// import { createClient } from "@/lib/supabase/server";
// import { redirect } from "next/navigation";
// import { PropsWithChildren } from "react";

// // This layout is a "Server Component"
// // It wraps *only* the pages inside the /ceo folder.
// // Its job is to be an extra layer of security.

// export default async function CeoLayout({ children }: PropsWithChildren) {
  
//   // 1. Create a server-side Supabase client (createClient is async in this project)
//   const supabase = await createClient();

//   // 2. Get the current user
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();

//   // 3. If no user, send to login (this is a double-check,
//   // the main (dashboard)/layout.tsx should have already caught this)
//   if (!user) {
//     return redirect("/login");
//   }

//   // 4. THE IMPORTANT PART: Fetch the user's role
//   const { data: profile, error } = await supabase
//     .from("profiles")
//     .select("role")
//     .eq("id", user.id)
//     .single();

//   // 5. If the role is NOT 'ceo', kick them out.
//   // This blocks 'member' users from ever seeing the CEO page.
//   if (error || !profile || profile.role !== "ceo") {
//     // We send them to their own dashboard, not the login page.
//     return redirect("/member");
//   }

//   // 6. If they ARE the 'ceo', let them see the page.
//   return <>{children}</>;
// }

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PropsWithChildren } from "react";

export default async function DashboardLayout({ children }: PropsWithChildren) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // Not logged in — redirect to login page
    return redirect("/login");
  }

  // Authenticated → allow access to ceo/member layout
  return <>{children}</>;
}
