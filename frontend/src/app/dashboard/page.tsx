import { DetectionDashboard } from "@/components/DetectionDashboard";
import { Suspense } from "react";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams;
  const taskId = typeof params.taskId === "string" ? params.taskId : "";

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-black px-4 py-8">
      <div className="max-w-6xl mx-auto mb-8">
         <h1 className="text-3xl font-bold">Analysis Results</h1>
         <p className="text-zinc-500 mt-2 hover:text-white transition-colors cursor-pointer w-max">
           {taskId ? (
             <>Scan ID: <span className="font-mono">#{taskId.split('-')[0].toUpperCase()}</span> <span className="text-electric-purple ml-2">[View Raw Data]</span></>
           ) : (
             "No Active Scan Found"
           )}
         </p>
      </div>
      
      {taskId ? (
        <DetectionDashboard taskId={taskId} />
      ) : (
        <div className="text-zinc-400 mt-12 p-8 text-center glass-panel rounded-2xl mx-auto max-w-lg">
          Please upload a valid file from the Analyze tab to view forensics data.
        </div>
      )}
    </div>
  );
}
