
// "use client";

// import { createClient } from "@/lib/supabase/client";
// import { useRouter } from "next/navigation";
// import { useState } from "react";
// import { Toaster, toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";

// export default function LoginPage() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const supabase = createClient();
//   const router = useRouter();

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     toast.loading("Logging in...");

//     const { error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });

//     toast.dismiss();

//     if (error) {
//       toast.error(error.message);
//       return;
//     }

//     toast.success("Login successful!");

//     // ✅ Redirect user to /ceo after successful login
//     router.push("/ceo");
//   };

//   return (
//     <>
//       <Toaster richColors />
//       <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
//         <Card className="w-full max-w-md mx-4">
//           <CardHeader className="text-center">
//             <CardTitle className="text-3xl font-bold">Neural System</CardTitle>
//             <CardDescription>
//               Please log in to access your CEOMind workspace.
//             </CardDescription>
//           </CardHeader>
//           <CardContent>
//             <form onSubmit={handleLogin} className="space-y-4">
//               <div className="space-y-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input
//                   id="email"
//                   type="email"
//                   placeholder="you@example.com"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="password">Password</Label>
//                 <Input
//                   id="password"
//                   type="password"
//                   placeholder="••••••••"
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                 />
//               </div>
//               <Button type="submit" className="w-full">
//                 Log In
//               </Button>
//             </form>
//           </CardContent>
//         </Card>
//       </div>
//     </>
//   );
// }


// "use client";

// import { createClient } from "@/lib/supabase/client";
// import { useRouter } from "next/navigation";
// import { useState } from "react";
// import { Toaster, toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";

// export default function LoginPage() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const supabase = createClient();
//   const router = useRouter();

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     toast.loading("Logging in...");

//     const { data, error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });

//     toast.dismiss();

//     if (error) {
//       toast.error(error.message);
//       return;
//     }

//     toast.success("Login successful!");

//     // ✅ Get user role
//     const { data: profile } = await supabase
//       .from("profiles")
//       .select("role")
//       .eq("id", data.user.id)
//       .single();

//     // ✅ Redirect based on role
//     if (profile?.role === "ceo") {
//       router.push("/ceo");
//     } else {
//       router.push("/member");
//     }
//   };

//   return (
//     <>
//       <Toaster richColors />
//       <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
//         <Card className="w-full max-w-md mx-4">
//           <CardHeader className="text-center">
//             <CardTitle className="text-3xl font-bold">Neural System</CardTitle>
//             <CardDescription>
//               Please log in to access your workspace.
//             </CardDescription>
//           </CardHeader>
//           <CardContent>
//             <form onSubmit={handleLogin} className="space-y-4">
//               <div className="space-y-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input
//                   id="email"
//                   type="email"
//                   placeholder="you@example.com"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="password">Password</Label>
//                 <Input
//                   id="password"
//                   type="password"
//                   placeholder="••••••••"
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                 />
//               </div>
//               <Button type="submit" className="w-full">
//                 Log In
//               </Button>
//             </form>
//           </CardContent>
//         </Card>
//       </div>
//     </>
//   );
// }

// "use client";

// import { useState } from "react";
// import { createClient } from "@/lib/supabase/client";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { toast, Toaster } from "sonner";

// export default function LoginPage() {
//   const supabase = createClient();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     toast.loading("Checking credentials...");

//     // 1️⃣ Sign in user
//     const { data, error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });

//     if (error || !data?.user) {
//       toast.dismiss();
//       toast.error("Invalid email or password");
//       setLoading(false);
//       return;
//     }

//     // 2️⃣ Fetch user's role
//     const { data: profile, error: roleError } = await supabase
//       .from("profiles")
//       .select("role")
//       .eq("id", data.user.id)
//       .single();

//     toast.dismiss();

//     if (roleError || !profile) {
//       toast.error("Failed to get role");
//       setLoading(false);
//       return;
//     }

//     // 3️⃣ Redirect based on role (full page reload = stable redirect)
//     toast.success("Login successful! Redirecting...");
//     if (profile.role === "ceo") {
//       window.location.href = "/ceo";
//     } else if (profile.role === "member") {
//       window.location.href = "/member";
//     } else {
//       toast.error("Role not assigned, contact admin");
//       await supabase.auth.signOut();
//       window.location.href = "/login";
//     }

//     setLoading(false);
//   };

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-gray-900 to-black text-white">
//       <Toaster richColors />
//       <form
//         onSubmit={handleLogin}
//         className="bg-gray-800 p-8 rounded-2xl shadow-lg w-full max-w-md space-y-6"
//       >
//         <h1 className="text-3xl font-bold text-center">Welcome to CEOMind</h1>
//         <p className="text-center text-gray-400 text-sm">
//           Sign in to continue your tasks
//         </p>

//         <div>
//           <Input
//             type="email"
//             placeholder="Email"
//             className="bg-gray-700 border-gray-600 text-white"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//           />
//         </div>
//         <div>
//           <Input
//             type="password"
//             placeholder="Password"
//             className="bg-gray-700 border-gray-600 text-white"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />
//         </div>

//         <Button
//           type="submit"
//           disabled={loading}
//           className="w-full bg-purple-600 hover:bg-purple-700 transition"
//         >
//           {loading ? "Signing in..." : "Sign In"}
//         </Button>
//       </form>
//     </div>
//   );
// }

"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast, Toaster } from "sonner";

export default function LoginPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    toast.loading("Checking credentials...");

    // 1️⃣ Sign in user
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data?.user) {
      toast.dismiss();
      toast.error("Invalid email or password");
      setLoading(false);
      return;
    }

    // 2️⃣ Fetch user's role
    const { data: profile, error: roleError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    toast.dismiss();

    if (roleError || !profile) {
      toast.error("Failed to get role");
      setLoading(false);
      return;
    }

    // 3️⃣ Redirect based on role
    toast.success("Login successful! Redirecting...");
    if (profile.role === "ceo") {
      window.location.href = "/ceo";
    } else if (profile.role === "member") {
      window.location.href = "/member";
    } else {
      toast.error("Role not assigned, contact admin");
      await supabase.auth.signOut();
      window.location.href = "/login";
    }

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-gray-900 to-black text-white">
      <Toaster richColors />
      <form
        onSubmit={handleLogin}
        className="bg-gray-800 p-8 rounded-2xl shadow-lg w-full max-w-md space-y-6 border border-gray-700"
      >
        <h1 className="text-3xl font-bold text-center text-purple-400">
         Extrude - Neural System
        </h1>
        <p className="text-center text-gray-400 text-sm">
          Sign in to access your dashboard
        </p>

        <div>
          <Input
            type="email"
            placeholder="Email"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <Input
            type="password"
            placeholder="Password"
            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-700 transition-all"
        >
          {loading ? "Signing in..." : "Sign In"}
        </Button>
      </form>
    </div>
  );
}
