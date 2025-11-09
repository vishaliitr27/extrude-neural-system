"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Toaster, toast } from "sonner";
import { LogOut } from "lucide-react";

// Define the type for a workflow
type Workflow = {
  id: string;
  name: string;
  description: string;
  created_at: string;
};

// Define the type for the user's profile
type Profile = {
  full_name: string;
  email: string;
};

export default function CeoDashboard() {
  const supabase = createClient();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [newWorkflowName, setNewWorkflowName] = useState("");
  const [newWorkflowDesc, setNewWorkflowDesc] = useState("");
  // Removed inviteEmail state

  // Fetch user profile and workflows on load
  useEffect(() => {
    const fetchData = async () => {
      // Fetch profile
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, email")
          .eq("id", user.id)
          .single();
        if (profileError) {
          toast.error("Failed to fetch profile");
        } else {
          setProfile(profileData);
        }
      }

      // Fetch workflows
      const { data: workflowData, error: workflowError } = await supabase
        .from("workflows")
        .select("*")
        .order("created_at", { ascending: false });

      if (workflowError) {
        toast.error("Failed to fetch workflows");
      } else {
        setWorkflows(workflowData);
      }
    };
    fetchData();
  }, [supabase]);

  // Removed handleInvite function

  // Handle creating a new workflow
  const handleCreateWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkflowName) return;

    toast.loading("Creating workflow...");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in to create a workflow.");
      return;
    }

    const { data: newWorkflow, error } = await supabase
      .from("workflows")
      .insert({
        name: newWorkflowName,
        description: newWorkflowDesc,
        created_by: user.id,
      })
      .select()
      .single();

    toast.dismiss();
    if (error) {
      toast.error(`Failed to create workflow: ${error.message}`);
    } else {
      toast.success(`Workflow "${newWorkflow.name}" created!`);
      // Add to list
      setWorkflows([newWorkflow, ...workflows]);
      setNewWorkflowName("");
      setNewWorkflowDesc("");
      // Redirect to the new workflow's editor page
      router.push(`/ceo/workflow/${newWorkflow.id}`);
    }
  };

  // Handle Logout Function
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <>
      <Toaster richColors />
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">CEO Dashboard</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Welcome, {profile?.full_name || profile?.email || "CEO"}
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </Button>
        </header>

        {/* Updated grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Section 1: Create Workflow Card */}
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4">
              Create New Workflow
            </h2>
            <form onSubmit={handleCreateWorkflow} className="space-y-4">
              <div>
                <Label htmlFor="workflow-name">Workflow Name</Label>
                <Input
                  id="workflow-name"
                  type="text"
                  placeholder="e.g., New Client Onboarding"
                  value={newWorkflowName}
                  onChange={(e) => setNewWorkflowName(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="workflow-desc">Description</Label>
                <Textarea
                  id="workflow-desc"
                  placeholder="What is this workflow for?"
                  value={newWorkflowDesc}
                  onChange={(e) => setNewWorkflowDesc(e.target.value)}
                  className="mt-1"
                />
              </div>
              <Button type="submit" className="w-full">
                Create and Edit
              </Button>
            </form>
          </div>

          {/* Section 2: Existing Workflows List */}
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4">Existing Workflows</h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {workflows.length > 0 ? (
                workflows.map((flow) => (
                  <div
                    key={flow.id}
                    className="p-4 border rounded-lg hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => router.push(`/ceo/workflow/${flow.id}`)}
                  >
                    <h3 className="text-lg font-semibold">{flow.name}</h3>
                    <p className="text-sm text-gray-500 truncate">
                      {flow.description || "No description"}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      Created: {new Date(flow.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No workflows created yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}