// import { createClient } from "@/lib/supabase/server";
// import { redirect } from "next/navigation";
// import { PropsWithChildren } from "react";

// export default async function MemberLayout({ children }: PropsWithChildren) {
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

//   // 🧩 Prevent redirect loops
//   if (error || !profile) {
//     redirect("/login");
//   }

//   if (profile.role === "ceo") {
//     redirect("/ceo");
//   }

//   if (profile.role !== "member") {
//     redirect("/login");
//   }

//   return <>{children}</>;
// }


import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PropsWithChildren } from "react";

export default async function MemberLayout({ children }: PropsWithChildren) {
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

  // ❌ Not MEMBER → redirect to CEO dashboard
  if (error || !profile || profile.role !== "member") {
    return redirect("/ceo");
  }

  return <>{children}</>;
}
