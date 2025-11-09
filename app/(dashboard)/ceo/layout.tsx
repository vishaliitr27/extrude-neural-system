// import { createClient } from "@/lib/supabase/server";
// import { redirect } from "next/navigation";
// import { PropsWithChildren } from "react";

// export default async function CeoLayout({ children }: PropsWithChildren) {
//   const supabase = await createClient();
//   const {
//     data: { user },
//   } = await supabase.auth.getUser();

//   if (!user) {
//     redirect("/login");
//   }

//   const { data: profile, error } = await supabase
//     .from("profiles")
//     .select("role")
//     .eq("id", user.id)
//     .single();

//   if (error || !profile) {
//     redirect("/login");
//   }

//   if (profile.role === "member") {
//     redirect("/member");
//   }

//   if (profile.role !== "ceo") {
//     redirect("/login");
//   }

//   return <>{children}</>;
// }


import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PropsWithChildren } from "react";

export default async function CeoLayout({ children }: PropsWithChildren) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  // ❌ Not CEO → redirect to their correct page
  if (error || !profile || profile.role !== "ceo") {
    return redirect("/member");
  }

  return <>{children}</>;
}
