import { UploadZone } from "@/components/UploadZone";

export default function AnalyzePage() {
  return (
    <div className="min-h-[calc(100vh-5rem)] bg-black px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-4">New Analysis Scan</h1>
          <p className="text-zinc-400">
            Upload media to verify authenticity. Our hybrid models will analyze pixel variance, temporal consistency, and LLM text footprints.
          </p>
        </div>

        <UploadZone />
        
      </div>
    </div>
  );
}
