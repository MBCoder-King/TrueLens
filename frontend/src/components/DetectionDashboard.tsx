"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ShieldAlert, CheckCircle, Clock } from "lucide-react";

export function DetectionDashboard({ taskId }: { taskId: string }) {
  const [reportData, setReportData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  useEffect(() => {
    async function fetchReport() {
      try {
        const res = await fetch(`${API_BASE}/v1/forensics/report/${taskId}`);
        if (!res.ok) throw new Error("Failed to fetch report");
        const data = await res.json();
        setReportData(data);
      } catch (error) {
        console.error("Error loading report:", error);
      } finally {
        setIsLoading(false);
      }
    }
    
    if (taskId) fetchReport();
  }, [taskId, API_BASE]);

  if (isLoading) {
    return <div className="text-zinc-400 mt-12 p-8 text-center glass-panel rounded-2xl mx-auto max-w-lg">Loading forensic report...</div>;
  }

  if (!reportData) {
    return <div className="text-crimson-red mt-12 text-center p-8 glass-panel rounded-2xl">Could not load report for task: {taskId}</div>;
  }

  // Derived states
  const scorePercent = Math.round((reportData.global_score || 0) * 100);
  const isHighRisk = scorePercent > 50;

  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
      {/* Main Content Area */}
      <div className="flex flex-col gap-6">
        {/* Top Result Card - Probability Meter & Badge */}
        <section className={`glass-panel p-8 rounded-2xl flex flex-col sm:flex-row items-center justify-between border-l-4 relative overflow-hidden ${isHighRisk ? "border-l-crimson-red" : "border-l-emerald-green"}`}>
          
          <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-[64px] -z-10 ${isHighRisk ? "bg-crimson-red/10" : "bg-emerald-green/10"}`} />

          <div className="flex flex-col gap-4">
             <div className="flex items-center gap-3">
               {isHighRisk ? (
                 <ShieldAlert className="text-crimson-red w-8 h-8" />
               ) : (
                 <CheckCircle className="text-emerald-green w-8 h-8" />
               )}
               <h2 className="text-2xl font-bold">Analysis Complete</h2>
             </div>
             <p className="text-zinc-400 max-w-md">
               {isHighRisk 
                 ? "The analyzed media file exhibits strong signatures of artificial generation or synthetic modification."
                 : "The analyzed media file appears to be largely authentic based on the current threshold settings."}
             </p>
             
             {/* Status Badge */}
             <div className={`inline-flex w-max items-center gap-2 px-4 py-2 rounded-full font-bold tracking-widest text-sm uppercase border ${
               isHighRisk 
                 ? "bg-crimson-red/20 border-crimson-red/50 text-crimson-red"
                 : "bg-emerald-green/20 border-emerald-green/50 text-emerald-green"
             }`}>
               {isHighRisk ? "[ HIGH RISK ]" : "[ AUTHENTIC ]"}
             </div>
          </div>

          {/* Probability Meter */}
          <div className="flex flex-col items-center justify-center mt-6 sm:mt-0 p-6 bg-black/40 rounded-full aspect-square border-2 border-dashed border-zinc-800 relative">
             <div className={`absolute inset-2 border-4 rounded-full border-t-transparent border-l-transparent rotate-45 ${isHighRisk ? "border-crimson-red" : "border-emerald-green"}`} />
             <span className="text-4xl font-black text-white glow-text-purple">{scorePercent}%</span>
             <span className="text-xs text-zinc-500 uppercase tracking-widest mt-1">AI Gen</span>
          </div>
        </section>

        {/* Explanation Panel (Textual XAI) */}
        <section className="glass-panel p-8 rounded-2xl relative overflow-hidden">
           <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
             <AlertTriangle className="w-5 h-5 text-amber" /> 
             Forensic Insights
           </h3>

           <div className="flex flex-col gap-4">
             {reportData.findings && reportData.findings.length > 0 ? (
               reportData.findings.map((finding: any, idx: number) => {
                 const isRed    = finding.color === "red";
                 const isAmber  = finding.color === "amber";
                 const conf: number = finding.confidence ?? (isRed ? 80 : isAmber ? 60 : 20);
                 const barColor = isRed
                   ? "bg-crimson-red"
                   : isAmber
                   ? "bg-amber"
                   : "bg-emerald-green";
                 const dotColor = isRed
                   ? "bg-crimson-red animate-pulse"
                   : isAmber
                   ? "bg-amber"
                   : "bg-emerald-green";
                 const confLabel = isRed
                   ? `${conf}% likely manipulated`
                   : isAmber
                   ? `${conf}% caution`
                   : `${conf}% authentic signal`;

                 return (
                   <div key={idx} className="p-5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
                     {/* Header row */}
                     <div className="flex items-center justify-between mb-2">
                       <div className="flex items-center gap-2">
                         <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColor}`} />
                         <span className="font-semibold text-zinc-100 text-sm">{finding.category}</span>
                       </div>
                       <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                         isRed   ? "bg-crimson-red/20 text-crimson-red" :
                         isAmber ? "bg-amber/20 text-amber" :
                                   "bg-emerald-green/20 text-emerald-green"
                       }`}>{conf}%</span>
                     </div>

                     {/* Plain-English detail */}
                     <p className="text-zinc-400 text-sm ml-4 mb-3 leading-relaxed">
                       {finding.details}
                     </p>

                     {/* Confidence bar */}
                     <div className="ml-4">
                       <div className="flex justify-between text-xs text-zinc-600 mb-1">
                         <span>Confidence</span>
                         <span className={isRed ? "text-crimson-red" : isAmber ? "text-amber" : "text-emerald-green"}>{confLabel}</span>
                       </div>
                       <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                         <div
                           className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                           style={{ width: `${conf}%` }}
                         />
                       </div>
                     </div>
                   </div>
                 );
               })
             ) : (
               <div className="text-zinc-500 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> No detailed findings generated for this scan.
               </div>
             )}
           </div>
        </section>
      </div>
    </div>
  );
}
