import { Palette } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center z-50">
      <div className="text-center">
        <div className="relative">
          <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-2xl animate-pulse mx-auto mb-6">
            <Palette className="w-10 h-10 text-white" />
          </div>
          <div className="absolute inset-0 w-20 h-20 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] blur-xl opacity-50 animate-pulse mx-auto" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent mb-2">
          Custom Forge
        </h2>
        <p className="text-sm text-muted-foreground animate-pulse">Loading your creative workspace...</p>
      </div>
    </div>
  );
}
