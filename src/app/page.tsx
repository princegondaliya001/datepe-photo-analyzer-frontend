import { AnalyzerTabs } from "@/components/AnalyzerTabs";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F6]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <AnalyzerTabs />
      </main>
    </div>
  );
}
