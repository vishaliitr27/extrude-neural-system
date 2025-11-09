// "use client";

// import { createClient } from "@/lib/supabase/client";
// import { useParams, useRouter } from "next/navigation";
// import { useEffect, useState } from "react";
// import { Toaster, toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";

// export default function MemberTaskPage() {
//   const supabase = createClient();
//   const router = useRouter();
//   const { id } = useParams(); // task id from URL

//   const [task, setTask] = useState<any>(null);
//   const [inputValue, setInputValue] = useState("");

//   useEffect(() => {
//     const fetchTask = async () => {
//       const { data, error } = await supabase
//         .from("tasks")
//         .select("id, title, instructions, status")
//         .eq("id", id)
//         .single();

//       if (error) {
//         toast.error("Failed to fetch task details");
//         console.error(error);
//       } else {
//         setTask(data);
//       }
//     };

//     fetchTask();
//   }, [id, supabase]);

//   const handleSubmit = async () => {
//     const { error } = await supabase
//       .from("tasks")
//       .update({ status: "completed", member_input: inputValue })
//       .eq("id", id);

//     if (error) {
//       toast.error("Failed to update task");
//     } else {
//       toast.success("Task submitted successfully!");
//       router.push("/member");
//     }
//   };

//   if (!task) return <p className="p-8">Loading...</p>;

//   return (
//     <>
//       <Toaster richColors />
//       <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8">
//         <Card className="max-w-xl mx-auto">
//           <CardHeader>
//             <CardTitle>{task.title}</CardTitle>
//           </CardHeader>
//           <CardContent className="space-y-4">
//             <p className="text-gray-600">{task.instructions}</p>

//             <Textarea
//               placeholder="Write your input or progress here..."
//               value={inputValue}
//               onChange={(e) => setInputValue(e.target.value)}
//             />

//             <Button onClick={handleSubmit} className="w-full">
//               Submit Task
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     </>
//   );
// }


"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Toaster, toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";

export default function TaskDetail() {
  const supabase = createClient();
  const router = useRouter();
  const { id } = useParams();
  const [task, setTask] = useState<any>(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchTask = async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("id, title, instructions, result, status")
        .eq("id", id)
        .single();

      if (error) {
        toast.error("Failed to load task");
        console.error(error);
      } else {
        setTask(data);
        setResult(data.result || "");
      }
      setLoading(false);
    };

    fetchTask();
  }, [id]);

  const handleSubmit = async () => {
    if (!result.trim()) {
      toast.error("Please write your task result before submitting!");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("tasks").update({ result }).eq("id", id);

    if (error) {
      toast.error("Failed to submit result");
      console.error(error);
    } else {
      toast.success("Result submitted successfully!");
      router.push("/member");
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!task) {
    return <p className="text-center text-gray-500 mt-10">Task not found.</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <Toaster richColors />
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex justify-between items-center">
          <Button variant="ghost" onClick={() => router.push("/member")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                task.status === "completed"
                  ? "bg-green-100 text-green-800"
                  : task.status === "in_progress"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              {task.status}
            </span>
          </div>
        </div>

        {/* Task Card */}
        <Card className="shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">{task.title}</CardTitle>
            <CardDescription className="text-gray-500">
              Please read the instructions carefully and submit your work below.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Instructions */}
            <div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">
                Instructions
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {task.instructions || "No specific instructions for this task."}
              </p>
            </div>

            {/* Result Input */}
            <div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">
                Your Work / Result
              </h3>
              <Textarea
                value={result}
                onChange={(e) => setResult(e.target.value)}
                placeholder="Write your report or task output here..."
                className="min-h-[150px] border-gray-300 dark:border-gray-600 focus:ring-purple-500"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-purple-600 hover:bg-purple-700 text-white font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Result"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
