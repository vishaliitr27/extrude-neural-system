// // This is the main workflow editor page
// // Path: src/app/(dashboard)/ceo/workflow/[id]/page.tsx
// "use client";

// // React and Next.js imports
// import React, {
//   useState,
//   useEffect,
//   useCallback,
//   DragEvent,
//   useRef,
//   MouseEvent,
// } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";

// // Supabase client
// import { createClient } from "@/lib/supabase/client";

// // React Flow imports
// import ReactFlow, {
//   ReactFlowProvider, // <-- Use this provider
//   useReactFlow, // <-- And this hook
//   Controls,
//   Background,
//   useNodesState,
//   useEdgesState,
//   addEdge,
//   OnConnect,
//   Connection,
//   Edge,
//   Node,
//   OnNodesChange,
//   OnEdgesChange,
//   XYPosition,
// } from "reactflow";
// import "reactflow/dist/style.css"; // This error will be fixed by globals.d.ts

// // --- FIX: Import uuid ---
// import { v4 as uuidv4 } from "uuid";

// // Shadcn UI components
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Label } from "@/components/ui/label";
// import { Toaster, toast } from "sonner"; // For showing notifications
// import { ArrowLeft, Plus, Save } from "lucide-react"; // Icons

// // --- Type Definitions ---

// type Profile = {
//   id: string;
//   full_name: string | null;
//   email: string | null;
// };

// // This is the DATA inside the node
// // (Matches the 'tasks' table in Supabase)
// type TaskData = {
//   id: string;
//   workflow_id: string;
//   title: string;
//   instructions: string | null;
//   assigned_to: string | null;
//   status: "todo" | "in_progress" | "completed";
//   position_x: number;
//   position_y: number;
// };

// // This is the React Flow Node, which CONTAINS TaskData
// type TaskNode = Node<TaskData>;
// type TaskEdge = Edge;

// // This is the main component, wrapped to get React Flow context
// function WorkflowEditor() {
//   const params = useParams();
//   const router = useRouter();
//   const supabase = createClient();
//   const workflowId = params.id as string;

//   // This hook gives us functions like `project`
//   const { project } = useReactFlow();
//   const reactFlowWrapper = useRef<HTMLDivElement>(null);

//   // --- React Flow State ---
//   // We type the state with the DATA type (TaskData)
//   const [nodes, setNodes, onNodesChange] = useNodesState<TaskData>([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState<TaskEdge>([]);

//   // --- App State ---
//   const [workflowName, setWorkflowName] = useState("Loading...");
//   const [members, setMembers] = useState<Profile[]>([]);
//   const [selectedNode, setSelectedNode] = useState<TaskNode | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   // --- Data Fetching ---
//   useEffect(() => {
//     if (!workflowId) return;

//     const fetchData = async () => {
//       setIsLoading(true);
//       toast.loading("Loading workflow...");

//       // 1. Fetch workflow details
//       const { data: workflowData, error: workflowError } = await supabase
//         .from("workflows")
//         .select("name")
//         .eq("id", workflowId)
//         .single();

//       if (workflowError) {
//         toast.error("Failed to load workflow.");
//         router.push("/ceo");
//         return;
//       }
//       setWorkflowName(workflowData.name);

//       // 2. Fetch all team members for the dropdown
//       const { data: membersData, error: membersError } = await supabase
//         .from("profiles")
//         .select("id, full_name, email")
//         .eq("role", "member");

//       if (membersData) setMembers(membersData);

//       // 3. Fetch tasks (nodes)
//       const { data: tasksData, error: tasksError } = await supabase
//         .from("tasks")
//         .select("*")
//         .eq("workflow_id", workflowId);

//       // 4. Fetch task links (edges)
//       const { data: linksData, error: linksError } = await supabase
//         .from("task_links")
//         .select("*")
//         .eq("workflow_id", workflowId);

//       // 5. Format data for React Flow
//       if (tasksData) {
//         const flowNodes: TaskNode[] = tasksData.map((task) => ({
//           id: task.id,
//           type: "default",
//           position: { x: task.position_x, y: task.position_y },
//           data: {
//             ...task,
//             status: task.status || "todo",
//           } as TaskData,
//         }));
//         setNodes(flowNodes);
//       }

//       if (linksData) {
//         const flowEdges: TaskEdge[] = linksData.map((link) => ({
//           id: link.id,
//           source: link.source_task_id,
//           target: link.target_task_id,
//           type: "smoothstep",
//         }));
//         setEdges(flowEdges);
//       }

//       setIsLoading(false);
//       toast.dismiss();
//       toast.success("Workflow loaded!");
//     };

//     fetchData();
//   }, [workflowId, supabase, setNodes, setEdges, router]);

//   // --- React Flow Callbacks ---

//   const onConnect: OnConnect = useCallback(
//     (connection: Connection) => {
//       const newEdge = {
//         id: uuidv4(), // Give the new edge a unique ID
//         ...connection,
//         type: "smoothstep",
//       } as TaskEdge;
//       setEdges((eds) => addEdge(newEdge, eds));
//     },
//     [setEdges]
//   );

//   const onNodeClick = (event: MouseEvent, node: TaskNode) => {
//     setSelectedNode(node);
//   };

//   const onPaneClick = () => {
//     setSelectedNode(null);
//   };

//   // --- Sidebar & Form Logic ---

//   const handleSidebarChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     if (!selectedNode) return;

//     const { name, value } = e.target;
//     const updatedNodeData = {
//       ...selectedNode.data,
//       [name]: value,
//     };
//     const updatedNode = {
//       ...selectedNode,
//       data: updatedNodeData,
//     };

//     setSelectedNode(updatedNode);

//     // Update the node in the main nodes list
//     setNodes((nds) =>
//       nds.map((n) => (n.id === selectedNode.id ? updatedNode : n))
//     );
//   };

//   const handleAssignToChange = (value: string) => {
//     if (!selectedNode) return;

//     const newAssignedId = value === "unassigned" ? null : value;
//     const updatedNodeData = {
//       ...selectedNode.data,
//       assigned_to: newAssignedId,
//     };
//     const updatedNode = {
//       ...selectedNode,
//       data: updatedNodeData,
//     };

//     setSelectedNode(updatedNode);

//     setNodes((nds) =>
//       nds.map((n) => (n.id === selectedNode.id ? updatedNode : n))
//     );
//   };

//   // --- Drag and Drop Logic ---

//   const onDragOver = useCallback((event: DragEvent) => {
//     event.preventDefault();
//     event.dataTransfer.dropEffect = "move";
//   }, []);

//   const onDrop = useCallback(
//     (event: DragEvent) => {
//       event.preventDefault();
//       if (!reactFlowWrapper.current) return;

//       const bounds = reactFlowWrapper.current.getBoundingClientRect();
//       const type = event.dataTransfer.getData("application/reactflow");

//       if (typeof type === "undefined" || !type) {
//         return;
//       }

//       // Use the `project` function to get real flow coordinates
//       const position = project({
//         x: event.clientX - bounds.left,
//         y: event.clientY - bounds.top,
//       });

//       const newNodeId = uuidv4();
//       const newNode: TaskNode = {
//         id: newNodeId,
//         type: "default",
//         position,
//         data: {
//           id: newNodeId,
//           workflow_id: workflowId,
//           title: "New Task",
//           instructions: "",
//           assigned_to: null,
//           position_x: position.x,
//           position_y: position.y,
//           status: "todo",
//         },
//       };

//       setNodes((nds) => nds.concat(newNode));
//       setSelectedNode(newNode); // Auto-select the new node
//     },
//     [project, setNodes, workflowId]
//   );

//   const onDragStart = (event: DragEvent, nodeType: string) => {
//     event.dataTransfer.setData("application/reactflow", nodeType);
//     event.dataTransfer.effectAllowed = "move";
//   };

//   // --- Save Logic ---

//   const onSave = async () => {
//     setIsSaving(true);
//     toast.loading("Saving changes...");

//     // 1. Format nodes into `tasks` for Supabase
//     const tasksToUpsert = nodes.map((node) => ({
//       id: node.id,
//       workflow_id: workflowId,
//       title: node.data.title,
//       instructions: node.data.instructions,
//       assigned_to: node.data.assigned_to,
//       status: node.data.status,
//       position_x: Math.round(node.position.x),
//       position_y: Math.round(node.position.y),
//     }));

//     // 2. Format edges into `task_links` for Supabase
//     const linksToInsert = edges.map((edge) => ({
//       id: edge.id, // Use the edge's ID (which we created with uuid)
//       workflow_id: workflowId,
//       source_task_id: edge.source,
//       target_task_id: edge.target,
//     }));

//     // 3. Save tasks (upsert)
//     const { error: tasksSaveError } = await supabase
//       .from("tasks")
//       .upsert(tasksToUpsert);

//     if (tasksSaveError) {
//       toast.dismiss();
//       toast.error(`Failed to save tasks: ${tasksSaveError.message}`);
//       setIsSaving(false);
//       return;
//     }

//     // 4. Save links (delete all and re-insert)
//     const { error: deleteLinksError } = await supabase
//       .from("task_links")
//       .delete()
//       .eq("workflow_id", workflowId);

//     if (deleteLinksError) {
//       toast.dismiss();
//       toast.error(`Failed to clear old links: ${deleteLinksError.message}`);
//       // Don't return, try to insert anyway
//     }

//     if (linksToInsert.length > 0) {
//       const { error: linksSaveError } = await supabase
//         .from("task_links")
//         .insert(linksToInsert);

//       if (linksSaveError) {
//         toast.dismiss();
//         toast.error(`Failed to save new links: ${linksSaveError.message}`);
//         setIsSaving(false);
//         return;
//       }
//     }

//     setIsSaving(false);
//     toast.dismiss();
//     toast.success("Workflow saved!");
//     router.refresh(); // Refresh to ensure data is in sync
//   };

//   // --- Render ---

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-screen">
//         <p>Loading workflow...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="flex h-screen w-full">
//       <Toaster richColors />
//       {/* --- Sidebar (Properties Panel) --- */}
//       <aside className="w-[350px] p-4 border-r bg-gray-50 dark:bg-gray-800 overflow-y-auto">
//         <h2 className="text-lg font-semibold mb-4">Add Task</h2>

//         {/* Draggable new node */}
//         <div
//           className="p-4 border-2 border-dashed rounded-lg text-center cursor-move hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center gap-2"
//           onDragStart={(e) => onDragStart(e, "default")}
//           draggable
//         >
//           <Plus className="h-4 w-4" />
//           Drag to Add Task
//         </div>

//         <hr className="my-4" />

//         <h2 className="text-lg font-semibold mb-4">Task Properties</h2>
//         {selectedNode ? (
//           <form className="space-y-4">
//             <div className="space-y-2">
//               <Label htmlFor="title">Task Title</Label>
//               <Input
//                 id="title"
//                 name="title"
//                 value={selectedNode.data.title}
//                 onChange={handleSidebarChange}
//               />
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="instructions">Instructions</Label>
//               <Textarea
//                 id="instructions"
//                 name="instructions"
//                 value={selectedNode.data.instructions || ""}
//                 onChange={handleSidebarChange}
//                 rows={5}
//               />
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="assign">Assign To</Label>
//               <Select
//                 value={selectedNode.data.assigned_to || "unassigned"}
//                 onValueChange={handleAssignToChange}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select a member" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="unassigned">Unassigned</SelectItem>
//                   {members.map((member) => (
//                     <SelectItem key={member.id} value={member.id}>
//                       {member.full_name || member.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <p className="text-sm text-gray-500">
//               Status:{" "}
//               <span className="font-medium">{selectedNode.data.status}</span>
//             </p>
//           </form>
//         ) : (
//           <p className="text-sm text-gray-600 dark:text-gray-400">
//             Click on a task to edit its properties.
//           </p>
//         )}
//       </aside>

//       {/* --- Main Flow Canvas --- */}
//       <main className="flex-1 h-full" ref={reactFlowWrapper}>
//         {/* Header */}
//         <header className="absolute top-0 left-[350px] right-0 p-4 z-10 bg-white dark:bg-gray-900 border-b shadow-sm flex items-center justify-between">
//           <div className="flex items-center gap-4">
//             <Button variant="outline" size="sm" asChild>
//               <Link href="/ceo">
//                 <ArrowLeft className="h-4 w-4 mr-2" />
//                 Back
//               </Link>
//             </Button>
//             <h1 className="text-xl font-semibold">{workflowName}</h1>
//           </div>
//           <Button size="sm" onClick={onSave} disabled={isSaving}>
//             <Save className="h-4 w-4 mr-2" />
//             {isSaving ? "Saving..." : "Save Changes"}
//           </Button>
//         </header>

//         {/* React Flow Component */}
//         <ReactFlow
//           nodes={nodes}
//           edges={edges}
//           onNodesChange={onNodesChange}
//           onEdgesChange={onEdgesChange}
//           onConnect={onConnect}
//           onNodeClick={onNodeClick}
//           onPaneClick={onPaneClick}
//           onDragOver={onDragOver}
//           onDrop={onDrop}
//           fitView
//         >
//           <Controls />
//           <Background />
//         </ReactFlow>
//       </main>
//     </div>
//   );
// }

// // --- Page Wrapper ---
// // We must wrap the editor in ReactFlowProvider
// export default function WorkflowEditorPage() {
//   return (
//     <ReactFlowProvider>
//       <WorkflowEditor />
//     </ReactFlowProvider>
//   );
// }

// this is old and woring code for workflow editor page 

// "use client";

// import React, {
//   useState,
//   useEffect,
//   useCallback,
//   DragEvent,
//   useRef,
//   MouseEvent,
// } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import { createClient } from "@/lib/supabase/client";
// import ReactFlow, {
//   ReactFlowProvider,
//   useReactFlow,
//   Controls,
//   Background,
//   useNodesState,
//   useEdgesState,
//   addEdge,
//   OnConnect,
//   Connection,
//   Edge,
//   Node,
//   XYPosition,
// } from "reactflow";
// import "reactflow/dist/style.css";
// import { v4 as uuidv4 } from "uuid";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Label } from "@/components/ui/label";
// import { Toaster, toast } from "sonner";
// import { ArrowLeft, Plus, Save } from "lucide-react";

// // --- Type Definitions ---
// type Profile = {
//   id: string;
//   full_name: string | null;
//   email: string | null;
// };

// type TaskData = {
//   id: string;
//   workflow_id: string;
//   title: string;
//   instructions: string | null;
//   assigned_to: string | null;
//   status: "todo" | "in_progress" | "completed";
//   position_x: number;
//   position_y: number;
// };

// type TaskNode = Node<TaskData>;
// type TaskEdge = Edge;

// function WorkflowEditor() {
//   const params = useParams();
//   const router = useRouter();
//   const supabase = createClient();
//   const workflowId = params.id as string;
//   const { project } = useReactFlow();
//   const reactFlowWrapper = useRef<HTMLDivElement>(null);

//   const [nodes, setNodes, onNodesChange] = useNodesState<TaskData>([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState<TaskEdge>([]);
//   const [workflowName, setWorkflowName] = useState("Loading...");
//   const [members, setMembers] = useState<Profile[]>([]);
//   const [selectedNode, setSelectedNode] = useState<TaskNode | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   // --- Load Data ---
//   useEffect(() => {
//     if (!workflowId) return;

//     const fetchData = async () => {
//       setIsLoading(true);
//       toast.loading("Loading workflow...");

//       // 1️⃣ Fetch workflow details
//       const { data: workflowData, error: workflowError } = await supabase
//         .from("workflows")
//         .select("name")
//         .eq("id", workflowId)
//         .single();
//       if (workflowError) {
//         toast.error("Failed to load workflow.");
//         router.push("/ceo");
//         return;
//       }
//       setWorkflowName(workflowData.name);

//       // 2️⃣ Fetch members
//       const { data: membersData } = await supabase
//         .from("profiles")
//         .select("id, full_name, email")
//         .eq("role", "member");
//       if (membersData) setMembers(membersData);

//       // 3️⃣ Fetch tasks (nodes)
//       const { data: tasksData } = await supabase
//         .from("tasks")
//         .select("*")
//         .eq("workflow_id", workflowId);

//       // 4️⃣ Fetch task links (edges)
//       const { data: linksData } = await supabase
//         .from("task_links")
//         .select("*")
//         .eq("workflow_id", workflowId);

//       if (tasksData) {
//         const flowNodes: TaskNode[] = tasksData.map((task) => ({
//           id: task.id,
//           type: "default",
//           position: { x: task.position_x, y: task.position_y },
//           data: { ...task },
//         }));
//         setNodes(flowNodes);
//       }

//       if (linksData) {
//         const flowEdges: TaskEdge[] = linksData.map((link) => ({
//           id: link.id,
//           source: link.source_task_id,
//           target: link.target_task_id,
//           type: "smoothstep",
//         }));
//         setEdges(flowEdges);
//       }

//       setIsLoading(false);
//       toast.dismiss();
//       toast.success("Workflow loaded!");
//     };

//     fetchData();
//   }, [workflowId, supabase, router]);

//   // --- React Flow Handlers ---
//   const onConnect: OnConnect = useCallback(
//     (connection: Connection) => {
//       const newEdge = {
//         id: uuidv4(),
//         ...connection,
//         type: "smoothstep",
//       } as TaskEdge;
//       setEdges((eds) => addEdge(newEdge, eds));
//     },
//     [setEdges]
//   );

//   const onNodeClick = (_: MouseEvent, node: TaskNode) => setSelectedNode(node);
//   const onPaneClick = () => setSelectedNode(null);

//   // --- Form Handling ---
//   const handleSidebarChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     if (!selectedNode) return;
//     const { name, value } = e.target;
//     const updatedNode = {
//       ...selectedNode,
//       data: { ...selectedNode.data, [name]: value },
//     };
//     setSelectedNode(updatedNode);
//     setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
//   };

//   const handleAssignToChange = (value: string) => {
//     if (!selectedNode) return;
//     const updatedNode = {
//       ...selectedNode,
//       data: { ...selectedNode.data, assigned_to: value === "unassigned" ? null : value },
//     };
//     setSelectedNode(updatedNode);
//     setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
//   };

//   // --- Drag and Drop ---
//   const onDragOver = useCallback((event: DragEvent) => {
//     event.preventDefault();
//     event.dataTransfer.dropEffect = "move";
//   }, []);

//   const onDrop = useCallback(
//     (event: DragEvent) => {
//       event.preventDefault();
//       if (!reactFlowWrapper.current) return;

//       const bounds = reactFlowWrapper.current.getBoundingClientRect();
//       const type = event.dataTransfer.getData("application/reactflow");
//       if (!type) return;

//       const position = project({
//         x: event.clientX - bounds.left,
//         y: event.clientY - bounds.top,
//       });

//       const newNodeId = uuidv4();
//       const newNode: TaskNode = {
//         id: newNodeId,
//         type: "default",
//         position,
//         data: {
//           id: newNodeId,
//           workflow_id: workflowId,
//           title: "New Task",
//           instructions: "",
//           assigned_to: null,
//           status: "todo",
//           position_x: position.x,
//           position_y: position.y,
//         },
//       };

//       setNodes((nds) => nds.concat(newNode));
//       setSelectedNode(newNode);
//     },
//     [project, workflowId]
//   );

//   const onDragStart = (event: DragEvent, nodeType: string) => {
//     event.dataTransfer.setData("application/reactflow", nodeType);
//     event.dataTransfer.effectAllowed = "move";
//   };

//   // --- Save ---
//   const onSave = async () => {
//     setIsSaving(true);
//     toast.loading("Saving workflow...");

//     const tasksToUpsert = nodes.map((node) => ({
//       id: node.id,
//       workflow_id: workflowId,
//       title: node.data.title,
//       instructions: node.data.instructions,
//       assigned_to: node.data.assigned_to,
//       status: node.data.status,
//       position_x: Math.round(node.position.x),
//       position_y: Math.round(node.position.y),
//     }));

//     const linksToInsert = edges.map((edge) => ({
//       id: edge.id,
//       workflow_id: workflowId,
//       source_task_id: edge.source,
//       target_task_id: edge.target,
//     }));

//     const { error: taskError } = await supabase.from("tasks").upsert(tasksToUpsert);
//     if (taskError) {
//       toast.error(`Error saving tasks: ${taskError.message}`);
//       setIsSaving(false);
//       return;
//     }

//     await supabase.from("task_links").delete().eq("workflow_id", workflowId);
//     if (linksToInsert.length > 0) {
//       const { error: linkError } = await supabase
//         .from("task_links")
//         .insert(linksToInsert);
//       if (linkError) toast.error(`Error saving links: ${linkError.message}`);
//     }

//     setIsSaving(false);
//     toast.dismiss();
//     toast.success("Workflow saved successfully!");
//     router.refresh();
//   };

//   if (isLoading)
//     return (
//       <div className="flex h-screen items-center justify-center">
//         <p>Loading workflow...</p>
//       </div>
//     );

//   return (
//     <div className="flex h-screen">
//       <Toaster richColors />

//       {/* --- Sidebar --- */}
//       <aside className="w-[350px] p-4 border-r bg-gray-50 dark:bg-gray-800 overflow-y-auto">
//         <h2 className="text-lg font-semibold mb-4">Add Task</h2>
//         <div
//           className="p-4 border-2 border-dashed rounded-lg text-center cursor-move hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center gap-2"
//           draggable
//           onDragStart={(e) => onDragStart(e, "default")}
//         >
//           <Plus className="h-4 w-4" />
//           Drag to Add Task
//         </div>

//         <hr className="my-4" />

//         <h2 className="text-lg font-semibold mb-4">Task Properties</h2>
//         {selectedNode ? (
//           <form className="space-y-4">
//             <div>
//               <Label htmlFor="title">Task Title</Label>
//               <Input
//                 id="title"
//                 name="title"
//                 value={selectedNode.data.title}
//                 onChange={handleSidebarChange}
//               />
//             </div>
//             <div>
//               <Label htmlFor="instructions">Instructions</Label>
//               <Textarea
//                 id="instructions"
//                 name="instructions"
//                 rows={5}
//                 value={selectedNode.data.instructions || ""}
//                 onChange={handleSidebarChange}
//               />
//             </div>
//             <div>
//               <Label>Assign To</Label>
//               <Select
//                 value={selectedNode.data.assigned_to || "unassigned"}
//                 onValueChange={handleAssignToChange}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select member" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="unassigned">Unassigned</SelectItem>
//                   {members.map((m) => (
//                     <SelectItem key={m.id} value={m.id}>
//                       {m.full_name || m.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <p className="text-sm text-gray-500">
//               Status: <span className="font-medium">{selectedNode.data.status}</span>
//             </p>
//           </form>
//         ) : (
//           <p className="text-sm text-gray-600">Click on a task to edit it.</p>
//         )}
//       </aside>

//       {/* --- Canvas --- */}
//       <main className="flex-1 h-full relative" ref={reactFlowWrapper}>
//         <header className="absolute top-0 left-[350px] right-0 p-4 bg-white dark:bg-gray-900 border-b flex justify-between items-center z-10">
//           <div className="flex items-center gap-4">
//             <Button variant="outline" size="sm" asChild>
//               <Link href="/ceo">
//                 <ArrowLeft className="h-4 w-4 mr-2" />
//                 Back
//               </Link>
//             </Button>
//             <h1 className="text-xl font-semibold">{workflowName}</h1>
//           </div>
//           <Button size="sm" onClick={onSave} disabled={isSaving}>
//             <Save className="h-4 w-4 mr-2" />
//             {isSaving ? "Saving..." : "Save Changes"}
//           </Button>
//         </header>

//         <ReactFlow
//           nodes={nodes}
//           edges={edges}
//           onNodesChange={onNodesChange}
//           onEdgesChange={onEdgesChange}
//           onConnect={onConnect}
//           onNodeClick={onNodeClick}
//           onPaneClick={onPaneClick}
//           onDragOver={onDragOver}
//           onDrop={onDrop}
//           fitView
//         >
//           <Controls />
//           <Background />
//         </ReactFlow>
//       </main>
//     </div>
//   );
// }

// export default function WorkflowEditorPage() {
//   return (
//     <ReactFlowProvider>
//       <WorkflowEditor />
//     </ReactFlowProvider>
//   );
// }



// this new page for new interactive workflow editor and will assign to member and input task details will be show 


// "use client";

// import React, {
//   useState,
//   useEffect,
//   useCallback,
//   useRef,
//   MouseEvent,
//   DragEvent,
// } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import { createClient } from "@/lib/supabase/client";
// import ReactFlow, {
//   ReactFlowProvider,
//   Controls,
//   Background,
//   useNodesState,
//   useEdgesState,
//   addEdge,
//   Node,
//   Edge,
//   Connection,
//   OnConnect,
//   NodeChange,
//   EdgeChange,
// } from "reactflow";
// import "reactflow/dist/style.css";
// import { v4 as uuidv4 } from "uuid";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectTrigger,
//   SelectContent,
//   SelectItem,
//   SelectValue,
// } from "@/components/ui/select";
// import { Label } from "@/components/ui/label";
// import { Toaster, toast } from "sonner";
// import { ArrowLeft, Plus, Save } from "lucide-react";

// // --- Type Definitions ---
// type Profile = {
//   id: string;
//   full_name: string | null;
//   email: string | null;
// };

// type TaskData = {
//   id: string;
//   workflow_id: string;
//   title: string;
//   instructions: string | null;
//   assigned_to: string | null;
//   status: "todo" | "in_progress" | "completed";
//   position_x: number;
//   position_y: number;
// };

// type TaskNode = Node<TaskData>;
// type TaskEdge = Edge<TaskData>;
// // ✅ Don’t pass <TaskEdge> to useEdgesState anymore
// const [nodes, setNodes, onNodesChange] = useNodesState<TaskData>([]);
// const [edges, setEdges, onEdgesChange] = useEdgesState([]); // <-- no generic here

// function WorkflowEditor() {
//   const params = useParams();
//   const router = useRouter();
//   const supabase = createClient();
//   const workflowId = params.id as string;
//   const reactFlowWrapper = useRef<HTMLDivElement>(null);

//   const [nodes, setNodes, onNodesChange] = useNodesState<TaskData>([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState<TaskEdge>([]);
//   const [workflowName, setWorkflowName] = useState("Loading...");
//   const [members, setMembers] = useState<Profile[]>([]);
//   const [selectedNode, setSelectedNode] = useState<TaskNode | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   // 🟢 Load Workflow + Tasks + Members
//   useEffect(() => {
//     if (!workflowId) return;

//     const fetchData = async () => {
//       setIsLoading(true);
//       toast.loading("Loading workflow...");

//       // 1️⃣ Fetch workflow name
//       const { data: workflowData, error: workflowError } = await supabase
//         .from("workflows")
//         .select("name")
//         .eq("id", workflowId)
//         .single();
//       if (workflowError) {
//         toast.error("Failed to load workflow.");
//         router.push("/ceo");
//         return;
//       }
//       setWorkflowName(workflowData.name);

//       // 2️⃣ Fetch members
//       const { data: membersData } = await supabase
//         .from("profiles")
//         .select("id, full_name, email")
//         .eq("role", "member");
//       if (membersData) setMembers(membersData);

//       // 3️⃣ Fetch tasks
//       const { data: tasksData } = await supabase
//         .from("tasks")
//         .select("*")
//         .eq("workflow_id", workflowId);

//       // 4️⃣ Fetch task links
//       const { data: linksData } = await supabase
//         .from("task_links")
//         .select("*")
//         .eq("workflow_id", workflowId);

//       if (tasksData) {
//         const flowNodes: TaskNode[] = tasksData.map((task) => ({
//           id: task.id,
//           type: "default",
//           position: { x: task.position_x, y: task.position_y },
//           data: { ...task },
//           style: {
//             border: "1px solid #999",
//             borderRadius: 8,
//             padding: 10,
//             backgroundColor: "#f0f9ff",
//           },
//         }));
//         setNodes(flowNodes);
//       }

//       if (linksData) {
//         const flowEdges: TaskEdge[] = linksData.map((link) => ({
//           id: link.id,
//           source: link.source_task_id,
//           target: link.target_task_id,
//           type: "smoothstep",
//           animated: true,
//         }));
//         setEdges(flowEdges);
//       }

//       setIsLoading(false);
//       toast.dismiss();
//       toast.success("Workflow loaded!");
//     };

//     fetchData();
//   }, [workflowId, supabase, router]);

//   // 🟡 Node Click / Pane Click
//   const onNodeClick = (_: MouseEvent, node: TaskNode) => setSelectedNode(node);
//   const onPaneClick = () => setSelectedNode(null);

//   // 🟠 Update Inputs
//   const handleSidebarChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     if (!selectedNode) return;
//     const { name, value } = e.target;
//     const updatedNode: TaskNode = {
//       ...selectedNode,
//       data: { ...selectedNode.data, [name]: value },
//     };
//     setSelectedNode(updatedNode);
//     setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
//   };

//   const handleAssignToChange = (value: string) => {
//     if (!selectedNode) return;
//     const updatedNode: TaskNode = {
//       ...selectedNode,
//       data: {
//         ...selectedNode.data,
//         assigned_to: value === "unassigned" ? null : value,
//       },
//     };
//     setSelectedNode(updatedNode);
//     setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
//   };

//   // 🟢 Connect Nodes
//   const onConnect: OnConnect = useCallback(
//     (connection: Connection) => {
//       if (!connection.source || !connection.target) return;
//       const newEdge: TaskEdge = {
//         id: uuidv4(),
//         source: connection.source,
//         target: connection.target,
//         type: "smoothstep",
//         animated: false, 
//       style: { stroke: "#555", strokeWidth: 2 },  
        
//       };
//       setEdges((eds) => addEdge(newEdge, eds));
//     },
//     [setEdges]
//   );

//   // 🟣 Drag & Drop Nodes
//   const onDragOver = useCallback((event: DragEvent) => {
//     event.preventDefault();
//     event.dataTransfer.dropEffect = "move";
//   }, []);

//   const onDrop = useCallback(
//     (event: DragEvent) => {
//       event.preventDefault();
//       if (!reactFlowWrapper.current) return;
//       const bounds = reactFlowWrapper.current.getBoundingClientRect();
//       const position = {
//         x: event.clientX - bounds.left,
//         y: event.clientY - bounds.top,
//       };

//       const newNodeId = uuidv4();
//       const newNode: TaskNode = {
//         id: newNodeId,
//         type: "default",
//         position,
//         data: {
//           id: newNodeId,
//           workflow_id: workflowId,
//           title: "New Task",
//           instructions: "",
//           assigned_to: null,
//           status: "todo",
//           position_x: position.x,
//           position_y: position.y,
//         },
//         style: {
//           border: "1px solid #999",
//           borderRadius: 8,
//           padding: 10,
//           backgroundColor: "#e0f7fa",
//         },
//       };
//       setNodes((nds) => nds.concat(newNode));
//       setSelectedNode(newNode);
//     },
//     [workflowId]
//   );

//   // 🔵 Save Workflow
//   const onSave = async () => {
//     setIsSaving(true);
//     toast.loading("Saving workflow...");

//     const tasksToUpsert = nodes.map((node) => ({
//       id: node.id,
//       workflow_id: workflowId,
//       title: node.data.title,
//       instructions: node.data.instructions,
//       assigned_to: node.data.assigned_to,
//       status: node.data.status,
//       position_x: Math.round(node.position.x),
//       position_y: Math.round(node.position.y),
//     }));

//     const linksToInsert = edges.map((edge) => ({
//       id: edge.id,
//       workflow_id: workflowId,
//       source_task_id: edge.source,
//       target_task_id: edge.target,
//     }));

//     const { error: taskError } = await supabase.from("tasks").upsert(tasksToUpsert);
//     if (taskError) {
//       toast.error(`Error saving tasks: ${taskError.message}`);
//       setIsSaving(false);
//       return;
//     }

//     await supabase.from("task_links").delete().eq("workflow_id", workflowId);
//     if (linksToInsert.length > 0) {
//       const { error: linkError } = await supabase
//         .from("task_links")
//         .insert(linksToInsert);
//       if (linkError) toast.error(`Error saving links: ${linkError.message}`);
//     }

//     setIsSaving(false);
//     toast.dismiss();
//     toast.success("Workflow saved successfully!");
//     router.refresh();
//   };

//   if (isLoading)
//     return (
//       <div className="flex h-screen items-center justify-center">
//         <p>Loading workflow...</p>
//       </div>
//     );

//   return (
//     <div className="flex h-screen">
//       <Toaster richColors />
//       {/* Sidebar */}
//       <aside className="w-[350px] p-4 border-r bg-gray-50 dark:bg-gray-800 overflow-y-auto">
//         <h2 className="text-lg font-semibold mb-4">Add Task</h2>
//         <div
//           className="p-4 border-2 border-dashed rounded-lg text-center cursor-move hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center gap-2"
//           draggable
//           onDragStart={(e) => e.dataTransfer.setData("application/reactflow", "default")}
//         >
//           <Plus className="h-4 w-4" /> Drag to Add Task
//         </div>
//         <hr className="my-4" />
//         <h2 className="text-lg font-semibold mb-4">Task Properties</h2>
//         {selectedNode ? (
//           <form className="space-y-4">
//             <div>
//               <Label htmlFor="title">Task Title</Label>
//               <Input
//                 id="title"
//                 name="title"
//                 value={selectedNode.data.title}
//                 onChange={handleSidebarChange}
//               />
//             </div>
//             <div>
//               <Label htmlFor="instructions">Instructions</Label>
//               <Textarea
//                 id="instructions"
//                 name="instructions"
//                 rows={5}
//                 value={selectedNode.data.instructions || ""}
//                 onChange={handleSidebarChange}
//               />
//             </div>
//             <div>
//               <Label>Assign To</Label>
//               <Select
//                 value={selectedNode.data.assigned_to || "unassigned"}
//                 onValueChange={handleAssignToChange}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select member" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="unassigned">Unassigned</SelectItem>
//                   {members.map((m) => (
//                     <SelectItem key={m.id} value={m.id}>
//                       {m.full_name || m.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <p className="text-sm text-gray-500">
//               Status: <span className="font-medium">{selectedNode.data.status}</span>
//             </p>
//           </form>
//         ) : (
//           <p className="text-sm text-gray-600">Click on a task to edit it.</p>
//         )}
//       </aside>

//       {/* Canvas */}
//       <main className="flex-1 h-full relative" ref={reactFlowWrapper}>
//         <header className="absolute top-0 left-[350px] right-0 p-4 bg-white dark:bg-gray-900 border-b flex justify-between items-center z-10">
//           <div className="flex items-center gap-4">
//             <Button variant="outline" size="sm" asChild>
//               <Link href="/ceo">
//                 <ArrowLeft className="h-4 w-4 mr-2" />
//                 Back
//               </Link>
//             </Button>
//             <h1 className="text-xl font-semibold">{workflowName}</h1>
//           </div>
//           <Button size="sm" onClick={onSave} disabled={isSaving}>
//             <Save className="h-4 w-4 mr-2" />
//             {isSaving ? "Saving..." : "Save Changes"}
//           </Button>
//         </header>

//         <ReactFlow
//           nodes={nodes.map((n) => ({
//             ...n,
//             data: { ...n.data, label: n.data.title }, // 🟢 Show title inside node
//           }))}
//           edges={edges}
//           onNodesChange={(changes: NodeChange<TaskData>[]) => onNodesChange(changes)}
//           onEdgesChange={(changes: EdgeChange<TaskData>[]) => onEdgesChange(changes)}
//           onConnect={onConnect}
//           onNodeClick={onNodeClick}
//           onPaneClick={onPaneClick}
//           onDragOver={onDragOver}
//           onDrop={onDrop}
//           fitView
//         >
//           <Controls />
//           <Background />
//         </ReactFlow>
//       </main>
//     </div>
//   );
// }

// export default function WorkflowEditorPage() {
//   return (
//     <ReactFlowProvider>
//       <WorkflowEditor />
//     </ReactFlowProvider>
//   );
// }


// "use client";

// import React, {
//   useState,
//   useEffect,
//   useCallback,
//   useRef,
//   MouseEvent,
//   DragEvent,
// } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import { createClient } from "@/lib/supabase/client";
// import ReactFlow, {
//   ReactFlowProvider,
//   Controls,
//   Background,
//   useNodesState,
//   useEdgesState,
//   addEdge,
//   Node,
//   Edge,
//   Connection,
//   OnConnect,
//   NodeChange,
//   EdgeChange,
// } from "reactflow";
// import "reactflow/dist/style.css";
// import { v4 as uuidv4 } from "uuid";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectTrigger,
//   SelectContent,
//   SelectItem,
//   SelectValue,
// } from "@/components/ui/select";
// import { Label } from "@/components/ui/label";
// import { Toaster, toast } from "sonner";
// import { ArrowLeft, Plus, Save } from "lucide-react";

// // --- Types ---
// type Profile = { id: string; full_name: string | null; email: string | null };
// type TaskData = {
//   id: string;
//   workflow_id: string;
//   title: string;
//   instructions: string | null;
//   assigned_to: string | null;
//   status: "todo" | "in_progress" | "completed";
//   position_x: number;
//   position_y: number;
// };
// type TaskNode = Node<TaskData>;
// type TaskEdge = Edge<TaskData>;

// // --- Helper Functions ---
// const createTaskNode = (task: TaskData, color = "#f0f9ff"): TaskNode => ({
//   id: task.id,
//   type: "default",
//   position: { x: task.position_x, y: task.position_y },
//   data: { ...task, label: task.title },
//   style: {
//     border: "1px solid #999",
//     borderRadius: 8,
//     padding: 10,
//     backgroundColor: color,
//   },
// });

// const createTaskEdge = (link: any): TaskEdge => ({
//   id: link.id,
//   source: link.source_task_id,
//   target: link.target_task_id,
//   type: "smoothstep",
//   animated: true,
// });

// // --- Workflow Editor ---
// function WorkflowEditor() {
//   const params = useParams();
//   const router = useRouter();
//   const supabase = createClient();
//   const workflowId = params.id as string;

//   const reactFlowWrapper = useRef<HTMLDivElement>(null);

//   const [nodes, setNodes, onNodesChange] = useNodesState<TaskData>([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState<TaskEdge>([]);
//   const [workflowName, setWorkflowName] = useState("Loading...");
//   const [members, setMembers] = useState<Profile[]>([]);
//   const [selectedNode, setSelectedNode] = useState<TaskNode | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   // --- Load Workflow ---
//   useEffect(() => {
//     if (!workflowId) return;

//     const fetchData = async () => {
//       setIsLoading(true);
//       toast.loading("Loading workflow...");

//       try {
//         const { data: workflowData, error: workflowError } = await supabase
//           .from("workflows")
//           .select("name")
//           .eq("id", workflowId)
//           .single();
//         if (workflowError) throw workflowError;
//         setWorkflowName(workflowData.name);

//         const { data: membersData } = await supabase
//           .from("profiles")
//           .select("id, full_name, email")
//           .eq("role", "member");
//         if (membersData) setMembers(membersData);

//         const { data: tasksData } = await supabase
//           .from("tasks")
//           .select("*")
//           .eq("workflow_id", workflowId);

//         const { data: linksData } = await supabase
//           .from("task_links")
//           .select("*")
//           .eq("workflow_id", workflowId);

//         if (tasksData) setNodes(tasksData.map((task) => createTaskNode(task)));
//         if (linksData) setEdges(linksData.map((link) => createTaskEdge(link)));

//         toast.dismiss();
//         toast.success("Workflow loaded!");
//       } catch (error) {
//         toast.error("Failed to load workflow.");
//         router.push("/ceo");
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchData();
//   }, [workflowId, supabase, router]);

//   // --- Node Clicks ---
//   const onNodeClick = useCallback((_e: MouseEvent, node: TaskNode) => setSelectedNode(node), []);
//   const onPaneClick = useCallback(() => setSelectedNode(null), []);

//   // --- Sidebar Handlers ---
//   const handleSidebarChange = useCallback(
//     (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//       if (!selectedNode) return;
//       const { name, value } = e.target;
//       const updatedNode = {
//         ...selectedNode,
//         data: { ...selectedNode.data, [name]: value },
//       };
//       setSelectedNode(updatedNode);
//       setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
//     },
//     [selectedNode]
//   );

//   const handleAssignToChange = useCallback(
//     (value: string) => {
//       if (!selectedNode) return;
//       const updatedNode = {
//         ...selectedNode,
//         data: { ...selectedNode.data, assigned_to: value === "unassigned" ? null : value },
//       };
//       setSelectedNode(updatedNode);
//       setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
//     },
//     [selectedNode]
//   );

//   // --- Connect Nodes ---
//   const onConnect: OnConnect = useCallback(
//     (connection: Connection) => {
//       if (!connection.source || !connection.target) return;
//       const newEdge: TaskEdge = {
//         id: uuidv4(),
//         source: connection.source,
//         target: connection.target,
//         type: "smoothstep",
//         animated: false,
//         style: { stroke: "#555", strokeWidth: 2 },
//       };
//       setEdges((eds) => addEdge(newEdge, eds));
//     },
//     [setEdges]
//   );

//   // --- Drag & Drop ---
//   const onDragOver = useCallback((event: DragEvent) => {
//     event.preventDefault();
//     event.dataTransfer.dropEffect = "move";
//   }, []);

//   const onDrop = useCallback(
//     (event: DragEvent) => {
//       event.preventDefault();
//       if (!reactFlowWrapper.current) return;
//       const bounds = reactFlowWrapper.current.getBoundingClientRect();
//       const position = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
//       const newNodeId = uuidv4();

//       const newNode: TaskNode = createTaskNode(
//         {
//           id: newNodeId,
//           workflow_id: workflowId,
//           title: "New Task",
//           instructions: "",
//           assigned_to: null,
//           status: "todo",
//           position_x: position.x,
//           position_y: position.y,
//         },
//         "#e0f7fa"
//       );

//       setNodes((nds) => nds.concat(newNode));
//       setSelectedNode(newNode);
//     },
//     [workflowId]
//   );

//   // --- Save Workflow ---
//   const onSave = useCallback(async () => {
//     setIsSaving(true);
//     toast.loading("Saving workflow...");

//     try {
//       const tasksToUpsert = nodes.map((node) => ({
//         id: node.id,
//         workflow_id: workflowId,
//         title: node.data.title,
//         instructions: node.data.instructions,
//         assigned_to: node.data.assigned_to,
//         status: node.data.status,
//         position_x: Math.round(node.position.x),
//         position_y: Math.round(node.position.y),
//       }));

//       const linksToInsert = edges.map((edge) => ({
//         id: edge.id,
//         workflow_id: workflowId,
//         source_task_id: edge.source,
//         target_task_id: edge.target,
//       }));

//       const { error: taskError } = await supabase.from("tasks").upsert(tasksToUpsert);
//       if (taskError) throw taskError;

//       await supabase.from("task_links").delete().eq("workflow_id", workflowId);
//       if (linksToInsert.length > 0) {
//         const { error: linkError } = await supabase.from("task_links").insert(linksToInsert);
//         if (linkError) throw linkError;
//       }

//       toast.dismiss();
//       toast.success("Workflow saved successfully!");
//       router.refresh();
//     } catch (error: any) {
//       toast.error(`Error saving workflow: ${error.message || error}`);
//     } finally {
//       setIsSaving(false);
//     }
//   }, [nodes, edges, supabase, workflowId, router]);

//   if (isLoading)
//     return (
//       <div className="flex h-screen items-center justify-center">
//         <p>Loading workflow...</p>
//       </div>
//     );

//   return (
//     <div className="flex h-screen">
//       <Toaster richColors />
//       {/* Sidebar */}
//       <aside className="w-[350px] p-4 border-r bg-gray-50 dark:bg-gray-800 overflow-y-auto">
//         <h2 className="text-lg font-semibold mb-4">Add Task</h2>
//         <div
//           className="p-4 border-2 border-dashed rounded-lg text-center cursor-move hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center gap-2"
//           draggable
//           onDragStart={(e) => e.dataTransfer.setData("application/reactflow", "default")}
//         >
//           <Plus className="h-4 w-4" /> Drag to Add Task
//         </div>

//         <hr className="my-4" />
//         <h2 className="text-lg font-semibold mb-4">Task Properties</h2>

//         {selectedNode ? (
//           <form className="space-y-4">
//             <div>
//               <Label htmlFor="title">Task Title</Label>
//               <Input
//                 id="title"
//                 name="title"
//                 value={selectedNode.data.title}
//                 onChange={handleSidebarChange}
//               />
//             </div>
//             <div>
//               <Label htmlFor="instructions">Instructions</Label>
//               <Textarea
//                 id="instructions"
//                 name="instructions"
//                 rows={5}
//                 value={selectedNode.data.instructions || ""}
//                 onChange={handleSidebarChange}
//               />
//             </div>
//             <div>
//               <Label>Assign To</Label>
//               <Select
//                 value={selectedNode.data.assigned_to || "unassigned"}
//                 onValueChange={handleAssignToChange}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select member" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="unassigned">Unassigned</SelectItem>
//                   {members.map((m) => (
//                     <SelectItem key={m.id} value={m.id}>
//                       {m.full_name || m.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <p className="text-sm text-gray-500">
//               Status: <span className="font-medium">{selectedNode.data.status}</span>
//             </p>
//           </form>
//         ) : (
//           <p className="text-sm text-gray-600">Click on a task to edit it.</p>
//         )}
//       </aside>

//       {/* Canvas */}
//       <main className="flex-1 h-full relative" ref={reactFlowWrapper}>
//         <header className="absolute top-0 left-[350px] right-0 p-4 bg-white dark:bg-gray-900 border-b flex justify-between items-center z-10">
//           <div className="flex items-center gap-4">
//             <Button variant="outline" size="sm" asChild>
//               <Link href="/ceo">
//                 <ArrowLeft className="h-4 w-4 mr-2" />
//                 Back
//               </Link>
//             </Button>
//             <h1 className="text-xl font-semibold">{workflowName}</h1>
//           </div>
//           <Button size="sm" onClick={onSave} disabled={isSaving}>
//             <Save className="h-4 w-4 mr-2" />
//             {isSaving ? "Saving..." : "Save Changes"}
//           </Button>
//         </header>

//         <ReactFlow
//           nodes={nodes}
//           edges={edges}
//           onNodesChange={onNodesChange}
//           onEdgesChange={onEdgesChange}
//           onConnect={onConnect}
//           onNodeClick={onNodeClick}
//           onPaneClick={onPaneClick}
//           onDragOver={onDragOver}
//           onDrop={onDrop}
//           fitView
//         >
//           <Controls />
//           <Background />
//         </ReactFlow>
//       </main>
//     </div>
//   );
// }

// // --- Page Wrapper ---
// export default function WorkflowEditorPage() {
//   return (
//     <ReactFlowProvider>
//       <WorkflowEditor />
//     </ReactFlowProvider>
//   );
// }

"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  DragEvent,
  useRef,
  MouseEvent,
} from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ReactFlow, {
  ReactFlowProvider,
  useReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  OnConnect,
  Connection,
  Edge,
  Node,
  XYPosition,
} from "reactflow";
import "reactflow/dist/style.css";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Toaster, toast } from "sonner";
import { ArrowLeft, Plus, Save } from "lucide-react";

// --- Type Definitions ---
type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
};

type TaskData = {
  id: string;
  workflow_id: string;
  title: string;
  instructions: string | null;
  assigned_to: string | null;
  status: "todo" | "in_progress" | "completed";
  position_x: number;
  position_y: number;
  result?: string | null; // ✅ new
};

type TaskNode = Node<TaskData>;
type TaskEdge = Edge;

// --- Main Component ---
function WorkflowEditor() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const workflowId = params.id as string;
  const { project } = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<TaskData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<TaskEdge>([]);
  const [workflowName, setWorkflowName] = useState("Loading...");
  const [members, setMembers] = useState<Profile[]>([]);
  const [selectedNode, setSelectedNode] = useState<TaskNode | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // --- Load Data ---
  useEffect(() => {
    if (!workflowId) return;

    const fetchData = async () => {
      setIsLoading(true);
      toast.loading("Loading workflow...");

      // 1️⃣ Fetch workflow details
      const { data: workflowData, error: workflowError } = await supabase
        .from("workflows")
        .select("name")
        .eq("id", workflowId)
        .single();

      if (workflowError || !workflowData) {
        toast.error("Failed to load workflow.");
        router.push("/ceo");
        return;
      }
      setWorkflowName(workflowData.name);

      // 2️⃣ Fetch members (only 'member' role)
    const { data: membersData, error: memberError } = await supabase
      .from("users_role")
      .select("id, full_name, email, role")
      .eq("role", "member");
    if (membersData) {
      console.log("Fetched members:", membersData);
      setMembers(membersData);
    }
    if (memberError) {
      console.error("Error fetching members:", memberError);
    }
      // setMembers(data);
      // setMembers(membersData);

      // 3️⃣ Fetch tasks (nodes)
      const { data: tasksData } = await supabase
        .from("tasks")
        .select("*")
        .eq("workflow_id", workflowId);

      // 4️⃣ Fetch task links (edges)
      const { data: linksData } = await supabase
        .from("task_links")
        .select("*")
        .eq("workflow_id", workflowId);

      // ✅ Set up flow nodes with visible titles
      if (tasksData) {
        const flowNodes: TaskNode[] = tasksData.map((task) => ({
          id: task.id,
          type: "default",
          position: { x: task.position_x, y: task.position_y },
          data: { ...task, label: task.title }, // title shown in node
        }));
        setNodes(flowNodes);
      }

      // ✅ Set up solid (non-animated) edges
      if (linksData) {
        const flowEdges: TaskEdge[] = linksData.map((link) => ({
          id: link.id,
          source: link.source_task_id,
          target: link.target_task_id,
          type: "smoothstep",
          animated: false, // solid line
        }));
        setEdges(flowEdges);
      }

      setIsLoading(false);
      toast.dismiss();
      toast.success("Workflow loaded!");
    };

    fetchData();
  }, [workflowId, supabase, router]);

  // --- React Flow Handlers ---
  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      const { source, target, sourceHandle, targetHandle } = connection;
      if (!source || !target) return;
      const newEdge: TaskEdge = {
        id: uuidv4(),
        source: source,
        target: target,
        // include handles only if present (React Flow expects undefined or string)
        sourceHandle: sourceHandle ?? undefined,
        targetHandle: targetHandle ?? undefined,
        type: "smoothstep",
        animated: false, // solid connection
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onNodeClick = (_: MouseEvent, node: TaskNode) => setSelectedNode(node);
  const onPaneClick = () => setSelectedNode(null);

  // --- Form Handlers ---
  const handleSidebarChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (!selectedNode) return;
    const { name, value } = e.target;

    const updatedNode = {
      ...selectedNode,
      data: { ...selectedNode.data, [name]: value, label: selectedNode.data.title },
    };
    setSelectedNode(updatedNode);
    setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
  };

  const handleAssignToChange = (value: string) => {
    if (!selectedNode) return;
    const updatedNode = {
      ...selectedNode,
      data: { ...selectedNode.data, assigned_to: value === "unassigned" ? null : value },
    };
    setSelectedNode(updatedNode);
    setNodes((nds) => nds.map((n) => (n.id === selectedNode.id ? updatedNode : n)));
  };

  // --- Drag & Drop Handlers ---
  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      if (!reactFlowWrapper.current) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      const newNodeId = uuidv4();
      const newNode: TaskNode = {
        id: newNodeId,
        type: "default",
        position,
        data: {
          id: newNodeId,
          workflow_id: workflowId,
          title: "New Task",
          instructions: "",
          assigned_to: null,
          status: "todo",
          position_x: position.x,
          position_y: position.y,
          result: "",
          // label: "New Task",
        },
      };

      setNodes((nds) => nds.concat(newNode));
      setSelectedNode(newNode);
    },
    [project, workflowId]
  );

  const onDragStart = (event: DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  // --- Save Workflow ---
  const onSave = async () => {
    setIsSaving(true);
    toast.loading("Saving workflow...");

    const tasksToUpsert = nodes.map((node) => ({
      id: node.id,
      workflow_id: workflowId,
      title: node.data.title,
      instructions: node.data.instructions,
      assigned_to: node.data.assigned_to,
      status: node.data.status,
      position_x: Math.round(node.position.x),
      position_y: Math.round(node.position.y),
      result: node.data.result || null, // ✅ Save result
    }));

    const linksToInsert = edges.map((edge) => ({
      id: edge.id,
      workflow_id: workflowId,
      source_task_id: edge.source,
      target_task_id: edge.target,
    }));

    const { error: taskError } = await supabase.from("tasks").upsert(tasksToUpsert);
    if (taskError) {
      toast.error(`Error saving tasks: ${taskError.message}`);
      setIsSaving(false);
      return;
    }

    await supabase.from("task_links").delete().eq("workflow_id", workflowId);
    if (linksToInsert.length > 0) {
      const { error: linkError } = await supabase
        .from("task_links")
        .insert(linksToInsert);
      if (linkError) toast.error(`Error saving links: ${linkError.message}`);
    }

    setIsSaving(false);
    toast.dismiss();
    toast.success("Workflow saved successfully!");
    router.refresh();
  };

  if (isLoading)
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-lg text-gray-600 animate-pulse">Loading workflow...</p>
      </div>
    );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Toaster richColors />

      {/* --- Sidebar --- */}
      <aside className="w-[360px] p-5 border-r bg-white dark:bg-gray-800 overflow-y-auto">
        <h2 className="text-lg font-semibold mb-3">Add Task</h2>

        <div
          className="p-4 border-2 border-dashed rounded-xl text-center cursor-move hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center gap-2"
          draggable
          onDragStart={(e) => onDragStart(e, "default")}
        >
          <Plus className="h-4 w-4" />
          Drag to Add Task
        </div>

        <hr className="my-5" />

        <h2 className="text-lg font-semibold mb-3">Task Properties</h2>

        {selectedNode ? (
          <form className="space-y-4">
            <div>
              <Label htmlFor="title">Task Title</Label>
              <Input
                id="title"
                name="title"
                value={selectedNode.data.title}
                onChange={handleSidebarChange}
              />
            </div>

            <div>
              <Label htmlFor="instructions">Instructions</Label>
              <Textarea
                id="instructions"
                name="instructions"
                rows={4}
                value={selectedNode.data.instructions || ""}
                onChange={handleSidebarChange}
              />
            </div>

            <div>
              <Label>Assign To</Label>
              <Select
                value={selectedNode.data.assigned_to || "unassigned"}
                onValueChange={handleAssignToChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.full_name || m.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="result">Task Result</Label>
              <Textarea
                id="result"
                name="result"
                rows={3}
                value={selectedNode.data.result || ""}
                onChange={handleSidebarChange}
                placeholder="Write result or feedback..."
              />
            </div>

            <p className="text-sm text-gray-500">
              Status: <span className="font-medium">{selectedNode.data.status}</span>
            </p>
          </form>
        ) : (
          <p className="text-sm text-gray-600 mt-2">
            Click on a task to view or edit it.
          </p>
        )}
      </aside>

      {/* --- Canvas --- */}
      <main className="flex-1 h-full relative" ref={reactFlowWrapper}>
        <header className="absolute top-0 left-[360px] right-0 p-4 bg-white dark:bg-gray-900 border-b flex justify-between items-center z-10">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link href="/ceo">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
            </Button>
            <h1 className="text-xl font-semibold">{workflowName}</h1>
          </div>
          <Button size="sm" onClick={onSave} disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </header>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onDragOver={onDragOver}
          onDrop={onDrop}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </main>
    </div>
  );
}

// --- Wrapper for ReactFlowProvider ---
export default function WorkflowEditorPage() {
  return (
    <ReactFlowProvider>
      <WorkflowEditor />
    </ReactFlowProvider>
  );
}
