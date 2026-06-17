"use client";
import Image from "next/image";

import { useCleanFlow } from "@/hooks/useCleanFlow";
import { StepHeader } from "@/components/StepHeader";
import { UploadStep } from "@/components/UploadStep";
import { ConfigureStep } from "@/components/ConfigureStep";
import { ResultStep } from "@/components/ResultStep";

export default function Home() {
  const flow = useCleanFlow();

  return (
    <div className="min-h-screen bg-paper">
      {/* ── Header ── */}
      <header className="border-b border-border bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm flex items-center justify-center">
              <Image
                src="/assets/cropped-logo-masjid-nusantara.png"
                alt="Logo"
                width={32}
                height={32}
              />
            </div>
            <span className="hidden sm:inline font-display font-700 text-xl tracking-tight text-ink">
              DataScrub YMN
            </span>
          </div>
          <StepHeader step={flow.step} />
        </div>
      </header>

      {/* ── Main ── */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        {flow.step === "upload" && (
          <UploadStep
            isDragging={flow.isDragging}
            isAnalyzing={flow.isAnalyzing}
            error={flow.error}
            fileInputRef={flow.fileInputRef}
            onFile={flow.handleFile}
            onDrop={flow.handleDrop}
            onDragOver={() => flow.setIsDragging(true)}
            onDragLeave={() => flow.setIsDragging(false)}
          />
        )}

        {flow.step === "configure" && flow.analyzeResult && (
          <ConfigureStep
            file={flow.file}
            analyzeResult={flow.analyzeResult}
            isCleaning={flow.isCleaning}
            error={flow.error}
            canClean={flow.canClean}
            normalizeColNames={flow.normalizeColNames}
            setNormalizeColNames={flow.setNormalizeColNames}
            removeDuplicates={flow.removeDuplicates}
            setRemoveDuplicates={flow.setRemoveDuplicates}
            dedupTimeColumn={flow.dedupTimeColumn}
            setDedupTimeColumn={flow.setDedupTimeColumn}
            dedupSubset={flow.dedupSubset}
            setDedupSubset={flow.setDedupSubset}
            removeNulls={flow.removeNulls}
            setRemoveNulls={flow.setRemoveNulls}
            filterColumn={flow.filterColumn}
            setFilterColumn={flow.setFilterColumn}
            filterValues={flow.filterValues}
            toggleFilterValue={flow.toggleFilterValue}
            setFilterValues={flow.setFilterValues}
            outputFormat={flow.outputFormat}
            setOutputFormat={flow.setOutputFormat}
            onClean={flow.handleClean}
            onReset={flow.handleReset}
          />
        )}

        {flow.step === "result" && flow.cleanResult && (
          <ResultStep
            cleanResult={flow.cleanResult}
            removedRows={flow.removedRows}
            removalPercent={flow.removalPercent}
            onDownload={flow.handleDownload}
            onReset={flow.handleReset}
          />
        )}
      </main>
    </div>
  );
}