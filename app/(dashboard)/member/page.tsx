// "use client";

// import { createClient } from "@/lib/supabase/client";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { Toaster, toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { LogOut, ChevronRight } from "lucide-react";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";

// // --- Type Definitions ---

// type Profile = {
//   full_name: string;
//   email: string;
// };

// // This type defines a task *and* the workflow name it belongs to
// type TaskWithWorkflow = {
//   id: string;
//   title: string;
//   status: "todo" | "in_progress" | "completed";
//   due_date: string | null;
//   workflows: {
//     name: string;
//   } | null; // Supabase can return the related workflow
// };

// // This type is for grouping tasks by workflow
// type GroupedTasks = {
//   [workflowName: string]: TaskWithWorkflow[];
// };

// export default function MemberDashboard() {
//   const supabase = createClient();
//   const router = useRouter();
//   const [profile, setProfile] = useState<Profile | null>(null);
//   const [tasks, setTasks] = useState<GroupedTasks>({});
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const fetchData = async () => {
//       setIsLoading(true);

//       // 1. Get the current user
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();
//       if (!user) {
//         toast.error("Not logged in.");
//         router.push("/login");
//         return;
//       }

//       // 2. Fetch the user's profile
//       const { data: profileData, error: profileError } = await supabase
//         .from("profiles")
//         .select("full_name, email")
//         .eq("id", user.id)
//         .single();

//       if (profileError) {
//         toast.error("Failed to fetch profile");
//       } else {
//         setProfile(profileData);
//       }

//       // 3. Fetch all tasks assigned to this user
//       // We also "join" the workflows table to get the workflow's name
//       const { data: taskData, error: taskError } = await supabase
//         .from("tasks")
//         .select(
//           `
//           id,
//           title,
//           status,
//           due_date,
//           workflows ( name )
//         `
//         )
//         .eq("assigned_to", user.id)
//         .order("created_at", { ascending: false }); // Show newest first

//       if (taskError) {
//         toast.error("Failed to fetch tasks");
//       } else {
//         // Group tasks by workflow
//         const grouped = taskData.reduce((acc, task) => {
//           const workflowName = (task.workflows as any)?.name || "Other Tasks";
//           if (!acc[workflowName]) {
//             acc[workflowName] = [];
//           }
//           acc[workflowName].push(task as unknown as TaskWithWorkflow);
//           return acc;
//         }, {} as GroupedTasks);
//         setTasks(grouped);
//       }

//       setIsLoading(false);
//     };

//     fetchData();
//   }, [supabase, router]);

//   const handleLogout = async () => {
//     await supabase.auth.signOut();
//     router.push("/login");
//   };

//   return (
//     <>
//       <Toaster richColors />
//       <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8">
//         {/* Header with Logout Button */}
//         <header className="mb-8 flex justify-between items-center">
//           <div>
//             <h1 className="text-3xl font-bold">Member Dashboard</h1>
//             <p className="text-lg text-gray-600 dark:text-gray-400">
//               Welcome, {profile?.full_name || profile?.email || "Member"}
//             </p>
//           </div>
//           <Button variant="outline" onClick={handleLogout}>
//             <LogOut className="mr-2 h-4 w-4" />
//             Log Out
//           </Button>
//         </header>

//         {/* Task List */}
//         <div className="space-y-8">
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="text-2xl font-semibold">Your Tasks</h2>
//             <Button
//               variant="outline"
//               onClick={() => router.push("/member/tasks")}
//               className="text-purple-400 border-gray-700 hover:bg-gray-800"
//             >
//               View All Tasks →
//             </Button>
//           </div>
//           {isLoading ? (
//             <p>Loading tasks...</p>
//           ) : Object.keys(tasks).length === 0 ? (
//             <p className="text-gray-500">
//               You have no assigned tasks. Great job!
//             </p>
//           ) : (
//             // Loop through each workflow group
//             Object.entries(tasks).map(([workflowName, taskList]) => (
//               <Card key={workflowName}>
//                 <CardHeader>
//                   <CardTitle>{workflowName}</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   {/* Loop through tasks in that group */}
//                   {taskList.map((task) => (
//                     <div
//                       key={task.id}
//                       className="flex items-center justify-between p-4 border rounded-lg hover:shadow-lg transition-shadow cursor-pointer"
//                       onClick={() => router.push(`/task/${task.id}`)}
//                     >
//                       <div>
//                         <h3 className="text-lg font-semibold">{task.title}</h3>
//                         <Badge
//                           className={
//                             task.status === "completed"
//                               ? "bg-green-100 text-green-800"
//                               : task.status === "in_progress"
//                               ? "bg-blue-100 text-blue-800"
//                               : "bg-gray-100 text-gray-800"
//                           }
//                         >
//                           {task.status}
//                         </Badge>
//                       </div>
//                       <ChevronRight className="h-5 w-5 text-gray-400" />
//                     </div>
//                   ))}
//                 </CardContent>
//               </Card>
//             ))
//           )}
//         </div>
//       </div>
//     </>
//   );
// }

// "use client";

// import { createClient } from "@/lib/supabase/client";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { Toaster, toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { LogOut, ChevronRight } from "lucide-react";
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";

// type Profile = {
//   full_name: string;
//   email: string;
// };

// type Workflow = {
//   name: string;
// };

// // Supabase returns workflows[] when selecting with relation
// type TaskWithWorkflow = {
//   id: string;
//   title: string;
//   status: "todo" | "in_progress" | "completed";
//   due_date: string | null;
//   workflows: Workflow[]; // <- Fix: It's an array
// };

// type GroupedTasks = {
//   [workflowName: string]: TaskWithWorkflow[];
// };

// export default function MemberDashboard() {
//   const supabase = createClient();
//   const router = useRouter();
//   const [profile, setProfile] = useState<Profile | null>(null);
//   const [tasks, setTasks] = useState<GroupedTasks>({});
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const fetchData = async () => {
//       setIsLoading(true);

//       // 1️⃣ Get current user
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();

//       if (!user) {
//         toast.error("Not logged in.");
//         router.push("/login");
//         return;
//       }

//       // 2️⃣ Fetch profile
//       const { data: profileData, error: profileError } = await supabase
//         .from("profiles")
//         .select("full_name, email")
//         .eq("id", user.id)
//         .single();

//       if (profileError) toast.error("Failed to fetch profile");
//       else setProfile(profileData);

//       // 3️⃣ Fetch tasks with related workflow
//       const { data: taskData, error: taskError } = await supabase
//         .from("tasks")
//         .select(`
//           id,
//           title,
//           status,
//           due_date,
//           workflows ( name )
//         `)
//         .eq("assigned_to", user.id)
//         .order("created_at", { ascending: false });

//       if (taskError) {
//         toast.error("Failed to fetch tasks");
//       } else if (taskData) {
//         // ✅ Normalize + group by workflow name
//         const grouped = taskData.reduce((acc, task) => {
//           const wfArray = task.workflows as Workflow[];
//           const workflowName = wfArray?.[0]?.name || "Other Tasks";

//           if (!acc[workflowName]) acc[workflowName] = [];
//           acc[workflowName].push(task as TaskWithWorkflow);

//           return acc;
//         }, {} as GroupedTasks);

//         setTasks(grouped);
//       }

//       setIsLoading(false);
//     };

//     fetchData();
//   }, [supabase, router]);

//   const handleLogout = async () => {
//     await supabase.auth.signOut();
//     router.push("/login");
//   };

//   return (
//     <>
//       <Toaster richColors />
//       <div className="min-h-screen bg-linear-to-b from-gray-950 to-gray-900 p-8 text-white">
//         {/* HEADER */}
//         <header className="mb-8 flex justify-between items-center">
//           <div>
//             <h1 className="text-3xl font-bold">🚀 Member Portal</h1>
//             <p className="text-lg text-gray-400">
//               Welcome, {profile?.full_name || profile?.email || "Member"}
//             </p>
//           </div>
//           <Button variant="outline" onClick={handleLogout} className="text-white border-gray-700 hover:bg-gray-800">
//             <LogOut className="mr-2 h-4 w-4" />
//             Log Out
//           </Button>
//         </header>

//         {/* TASK LIST */}
//         <section className="space-y-8">
//           <h2 className="text-2xl font-semibold mb-4">Your Tasks</h2>

//           {isLoading ? (
//             <p className="text-gray-400">Loading tasks...</p>
//           ) : Object.keys(tasks).length === 0 ? (
//             <p className="text-gray-500">You have no assigned tasks 🎉</p>
//           ) : (
//             Object.entries(tasks).map(([workflowName, taskList]) => (
//               <Card key={workflowName} className="bg-gray-800 border-gray-700">
//                 <CardHeader>
//                   <CardTitle className="text-xl text-purple-400 font-semibold">
//                     {workflowName}
//                   </CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   {taskList.map((task) => (
//                     <div
//                       key={task.id}
//                       className="flex items-center justify-between p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition"
//                       onClick={() => router.push(`/task/${task.id}`)}
//                     >
//                       <div>
//                         <h3 className="text-lg font-medium">{task.title}</h3>
//                         <Badge
//                           className={
//                             task.status === "completed"
//                               ? "bg-green-600"
//                               : task.status === "in_progress"
//                               ? "bg-blue-600"
//                               : "bg-gray-600"
//                           }
//                         >
//                           {task.status}
//                         </Badge>
//                       </div>
//                       <ChevronRight className="h-5 w-5 text-gray-400" />
//                     </div>
//                   ))}
//                 </CardContent>
//               </Card>
//             ))
//           )}
//         </section>
//       </div>
//     </>
//   );
// }

// this is corrected code for sample page only

// "use client";

// import { createClient } from "@/lib/supabase/client";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { Toaster, toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { LogOut, ChevronRight } from "lucide-react";
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";

// // --- Type Definitions ---
// type Profile = {
//   full_name: string;
//   email: string;
// };

// type TaskWithWorkflow = {
//   id: string;
//   title: string;
//   status: "todo" | "in_progress" | "completed";
//   due_date: string | null;
//   workflows: {
//     name: string;
//   } | null;
// };

// type GroupedTasks = {
//   [workflowName: string]: TaskWithWorkflow[];
// };

// export default function MemberDashboard() {
//   const supabase = createClient();
//   const router = useRouter();
//   const [profile, setProfile] = useState<Profile | null>(null);
//   const [tasks, setTasks] = useState<GroupedTasks>({});
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const fetchData = async () => {
//       setIsLoading(true);

//       // 1️⃣ Get the current user
//       const { data: { user } } = await supabase.auth.getUser();
//       if (!user) {
//         toast.error("Not logged in.");
//         router.push("/login");
//         return;
//       }

//       // 2️⃣ Fetch profile info
//       const { data: profileData, error: profileError } = await supabase
//         .from("profiles")
//         .select("full_name, email")
//         .eq("id", user.id)
//         .single();

//       if (profileError) toast.error("Failed to fetch profile");
//       else setProfile(profileData);

//       // 3️⃣ Fetch tasks + related workflow
//       const { data: taskData, error: taskError } = await supabase
//         .from("tasks")
//         .select(`
//           id,
//           title,
//           status,
//           due_date,
//           workflows ( name )
//         `)
//         .eq("assigned_to", user.id)
//         .order("created_at", { ascending: false });

//       if (taskError) toast.error("Failed to fetch tasks");
//       else {
//         // ✅ Fix: if Supabase returns an array for 'workflows', take the first item
//         const normalized = taskData.map((t: any) => ({
//           ...t,
//           workflows: Array.isArray(t.workflows)
//             ? t.workflows[0] || null
//             : t.workflows,
//         }));

//         const grouped = normalized.reduce((acc: GroupedTasks, task: TaskWithWorkflow) => {
//           const workflowName = task.workflows?.name || "Other Tasks";
//           if (!acc[workflowName]) acc[workflowName] = [];
//           acc[workflowName].push(task);
//           return acc;
//         }, {});

//         setTasks(grouped);
//       }

//       setIsLoading(false);
//     };

//     fetchData();
//   }, [supabase, router]);

//   const handleLogout = async () => {
//     await supabase.auth.signOut();
//     router.push("/login");
//   };

//   return (
//     <>
//       <Toaster richColors />
//       <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8 text-gray-900 dark:text-white">
//         {/* HEADER */}
//         <header className="mb-8 flex justify-between items-center">
//           <div>
//             <h1 className="text-3xl font-bold">🚀 Member Dashboard</h1>
//             <p className="text-lg text-gray-600 dark:text-gray-400">
//               Welcome, {profile?.full_name || profile?.email || "Member"}
//             </p>
//           </div>
//           <Button variant="outline" onClick={handleLogout}>
//             <LogOut className="mr-2 h-4 w-4" />
//             Log Out
//           </Button>
//         </header>

//         {/* TASK SECTION */}
//         <div className="space-y-8">
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="text-2xl font-semibold">Your Tasks</h2>
//             <Button
//               variant="outline"
//               onClick={() => router.push("/member/tasks")}
//               className="text-purple-400 border-gray-700 hover:bg-gray-800"
//             >
//               View All Tasks →
//             </Button>
//           </div>

//           {isLoading ? (
//             <p className="text-gray-500">Loading tasks...</p>
//           ) : Object.keys(tasks).length === 0 ? (
//             <p className="text-gray-500">You have no assigned tasks 🎉</p>
//           ) : (
//             Object.entries(tasks).map(([workflowName, taskList]) => (
//               <Card key={workflowName} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
//                 <CardHeader>
//                   <CardTitle className="text-purple-500 font-semibold">{workflowName}</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   {taskList.map((task) => (
//                     <div
//                       key={task.id}
//                       className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition cursor-pointer"
//                       onClick={() => router.push(`/member/tasks/${task.id}`)} // ✅ fixed link
//                     >
//                       <div>
//                         <h3 className="text-lg font-medium">{task.title}</h3>
//                         <Badge
//                           className={
//                             task.status === "completed"
//                               ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
//                               : task.status === "in_progress"
//                               ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
//                               : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
//                           }
//                         >
//                           {task.status}
//                         </Badge>
//                       </div>
//                       <ChevronRight className="h-5 w-5 text-gray-400" />
//                     </div>
//                   ))}
//                 </CardContent>
//               </Card>
//             ))
//           )}
//         </div>
//       </div>
//     </>
//   );
// }




"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LogOut, ChevronRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// --- Type Definitions ---
type Profile = {
  full_name: string | null;
  email: string | null;
};

type TaskWithWorkflow = {
  id: string;
  title: string;
  instructions: string | null;
  status: "todo" | "in_progress" | "completed";
  
};

export default function MemberDashboard() {
  const supabase = createClient();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tasks, setTasks] = useState<TaskWithWorkflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      // 1️⃣ Get logged-in user
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please log in first.");
        router.push("/login");
        return;
      }

      // 2️⃣ Fetch user profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .single();
      setProfile(profileData);

      // 3️⃣ Fetch all tasks assigned to this member with creator info
      const { data: taskData, error: taskError } = await supabase
        .from("tasks")
        .select(
          "id, title, instructions, status" 
        )
        .eq("assigned_to", user.id)
         .order("created_at", { ascending: false });

      if (taskError) {
        toast.error("Failed to load tasks.");
        console.error(taskError);
      } else {
        setTasks(
          taskData.map((t: any) => ({
            id: t.id,
            title: t.title,
            instructions: t.instructions,
            status: t.status,
          }))
        );
      }

      setIsLoading(false);
    };

    fetchData();
  }, [supabase, router]);

  // 4️⃣ Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <>
      <Toaster richColors />
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8">
        {/* Header */}
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Member Dashboard</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Welcome, {profile?.full_name || profile?.email || "Member"}
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </Button>
        </header>

        {/* Task Cards */}
        <h2 className="text-2xl font-semibold mb-6">Assigned Tasks</h2>
        {isLoading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-500">No tasks assigned yet.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <Card
                key={task.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(`/member/task/${task.id}`)}
              >
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">
                    {task.title}
                  </CardTitle>
                  <CardDescription>
                    {task.instructions?.substring(0, 80) ||
                      "No description available."}
                    {task.instructions && task.instructions.length > 80
                      ? "..."
                      : ""}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    <span className="block">
                      Assigned by:{" "}
                      {/* <strong>
                        {task.assigned_by?.full_name ||
                          task.assigned_by?.email ||
                          "Unknown"}
                      </strong> */}
                    </span>
                  </div>
                  <Badge
                    className={
                      task.status === "completed"
                        ? "bg-green-100 text-green-800"
                        : task.status === "in_progress"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-800"
                    }
                  >
                    {task.status}
                  </Badge>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
