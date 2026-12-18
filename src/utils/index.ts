import { CAP_LABELS, UPLOAD_RULES, WEIGHTED_GROUP_LABELS } from "@/constants";
import type { CompareResult, RankedPhotoItem, ScoringResult } from "@/types";

export function validateImageFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  if (
    mime === "image/heic" ||
    mime === "image/heif" ||
    UPLOAD_RULES.rejectedHeicExtensions.some((ext) => lowerName.endsWith(ext))
  ) {
    return "HEIC/HEIF photos from iOS must be converted to JPEG, PNG, or WebP before uploading.";
  }

  const hasAllowedMime = UPLOAD_RULES.allowedMimeTypes.includes(
    mime as (typeof UPLOAD_RULES.allowedMimeTypes)[number]
  );
  const hasAllowedExt = UPLOAD_RULES.allowedExtensions.some((ext) =>
    lowerName.endsWith(ext)
  );

  if (!hasAllowedMime && !hasAllowedExt) {
    return "Unsupported file format. Please upload a JPEG, PNG, or WebP image.";
  }

  if (file.size <= 0) {
    return "This file appears empty. Please choose a valid photo.";
  }

  if (file.size > UPLOAD_RULES.maxFileSizeBytes) {
    return `Photo exceeds the ${UPLOAD_RULES.maxFileSizeLabel} upload limit (${formatFileSize(file.size)} selected).`;
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getScoreAccentClass(scoreOutOf10: number): string {
  if (scoreOutOf10 >= 8) {
    return "text-emerald-700";
  }
  if (scoreOutOf10 >= 5) {
    return "text-amber-700";
  }
  return "text-rose-700";
}

export function formatCapLabel(capKey: string): string {
  return CAP_LABELS[capKey] ?? capKey;
}

function getFaceVisibilityScore(item: RankedPhotoItem): number {
  return (
    item.result.factors.find((factor) => factor.key === "faceVisibility")
      ?.scoreOutOf100 ?? 0
  );
}

/**
 * Explains how a tie on the 1-10 integer score was broken using the backend's
 * exact deterministic tie-breakers (raw 0-100 rubric score, then face visibility).
 */
export function getTieBreakerNote(
  rankedPhotos: RankedPhotoItem[],
  index: number
): string | null {
  const current = rankedPhotos[index];
  if (!current) {
    return null;
  }

  const tiedPeers = rankedPhotos.filter(
    (peer) =>
      peer.rank !== current.rank && peer.result.score === current.result.score
  );
  if (tiedPeers.length === 0) {
    return null;
  }

  const nextTied = rankedPhotos[index + 1];
  const prevTied = rankedPhotos[index - 1];

  if (nextTied && nextTied.result.score === current.result.score) {
    if (current.result.rawScoreOutOf100 > nextTied.result.rawScoreOutOf100) {
      return `Tied at ${current.result.score}/10 with #${nextTied.rank} (${nextTied.label}) — ranked ahead on weighted rubric score (${current.result.rawScoreOutOf100}/100 vs ${nextTied.result.rawScoreOutOf100}/100).`;
    }

    const currentFace = getFaceVisibilityScore(current);
    const nextFace = getFaceVisibilityScore(nextTied);
    if (currentFace > nextFace) {
      return `Tied at ${current.result.score}/10 and ${current.result.rawScoreOutOf100}/100 with #${nextTied.rank} — ranked ahead on clearer face visibility (${currentFace}/100 vs ${nextFace}/100).`;
    }

    return `Evenly tied at ${current.result.score}/10 (${current.result.rawScoreOutOf100}/100) with #${nextTied.rank}; upload order preserved.`;
  }

  if (prevTied && prevTied.result.score === current.result.score) {
    if (prevTied.result.rawScoreOutOf100 > current.result.rawScoreOutOf100) {
      return `Tied at ${current.result.score}/10 with #${prevTied.rank} (${prevTied.label}) — placed below it on weighted rubric score (${current.result.rawScoreOutOf100}/100 vs ${prevTied.result.rawScoreOutOf100}/100).`;
    }

    const currentFace = getFaceVisibilityScore(current);
    const prevFace = getFaceVisibilityScore(prevTied);
    if (prevFace > currentFace) {
      return `Tied at ${current.result.score}/10 and ${current.result.rawScoreOutOf100}/100 with #${prevTied.rank} — placed below it on face visibility (${currentFace}/100 vs ${prevFace}/100).`;
    }

    return `Evenly tied at ${current.result.score}/10 (${current.result.rawScoreOutOf100}/100) with #${prevTied.rank}; upload order preserved.`;
  }

  return null;
}

export function getComparedAdvantageSummary(
  rankedPhotos: RankedPhotoItem[],
  index: number
): string | null {
  const current = rankedPhotos[index];
  const runnerUp = rankedPhotos[index + 1];
  if (!current || !runnerUp) {
    return null;
  }

  const advantages = current.result.factors
    .map((factor) => {
      const peerFactor = runnerUp.result.factors.find(
        (item) => item.key === factor.key
      );
      return {
        label: factor.label.toLowerCase(),
        delta: factor.scoreOutOf100 - (peerFactor?.scoreOutOf100 ?? 0),
      };
    })
    .filter((entry) => entry.delta >= 5)
    .sort((a, b) => b.delta - a.delta)
    .slice(0, 2)
    .map((entry) => entry.label);

  if (advantages.length === 0) {
    return null;
  }

  return `Placed ahead of #${runnerUp.rank} (${runnerUp.label}) thanks to stronger ${advantages.join(" and ")}.`;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function wrapPrintableHtmlDocument(title: string, bodyContent: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #18181b;
      margin: 0;
      padding: 32px;
      line-height: 1.5;
      background: #ffffff;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #f4f4f5;
      padding-bottom: 16px;
      margin-bottom: 24px;
    }
    .brand { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #e11d48; font-weight: 700; }
    h1 { margin: 4px 0 6px; font-size: 24px; }
    .muted { color: #52525b; font-size: 13px; margin: 0; }
    .score-box {
      text-align: right;
      background: #fafafa;
      border: 1px solid #e4e4e7;
      border-radius: 12px;
      padding: 12px 18px;
      min-width: 150px;
    }
    .score-num { font-size: 32px; font-weight: 800; line-height: 1.1; }
    .verdict { font-size: 13px; font-weight: 700; margin-top: 4px; color: #18181b; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 20px 0; }
    .card {
      border: 1px solid #e4e4e7;
      border-radius: 10px;
      padding: 14px;
      break-inside: avoid;
      margin-bottom: 14px;
    }
    .card h2 { margin: 0 0 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: #3f3f46; }
    ul { margin: 0; padding-left: 18px; font-size: 13px; }
    li { margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12.5px; }
    th, td { border-bottom: 1px solid #e4e4e7; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #fafafa; font-weight: 600; color: #3f3f46; }
    .metrics {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-top: 12px;
      font-size: 12px;
    }
    .metric-cell { border: 1px solid #e4e4e7; border-radius: 8px; padding: 8px 10px; }
    .metric-label { color: #71717a; display: block; margin-bottom: 2px; }
    .fairness {
      margin-top: 22px;
      padding: 12px 14px;
      border-radius: 10px;
      background: #fafafa;
      border: 1px solid #e4e4e7;
      font-size: 12.5px;
    }
    .print-bar { margin-bottom: 18px; display: flex; justify-content: flex-end; gap: 8px; }
    .print-btn {
      background: #18181b;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    @media print {
      .print-bar { display: none; }
      body { padding: 14px; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  ${bodyContent}
</body>
</html>`;
}

function renderPrintableList(items: string[], emptyText: string): string {
  return items.length > 0
    ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : `<p class="muted">${escapeHtml(emptyText)}</p>`;
}

export function buildPrintableReportHtml(
  result: ScoringResult,
  fileName: string
): string {
  const generatedAt = new Date().toLocaleString();
  const safeName = escapeHtml(fileName || "profile-photo");
  const safeMode =
    result.analysisMode === "hybrid"
      ? "Hybrid (Sharp pixel metrics + Gemini vision signals)"
      : "Code-only partial (Gemini unavailable)";

  const factorRows = result.factors
    .map(
      (factor) => `
        <tr>
          <td><strong>${escapeHtml(factor.label)}</strong></td>
          <td>${escapeHtml(WEIGHTED_GROUP_LABELS[factor.weightedGroup] ?? factor.weightedGroup)} (${factor.weightPercent}%)</td>
          <td><strong>${factor.scoreOutOf10}/10</strong></td>
          <td>${escapeHtml(factor.summary)}</td>
        </tr>
      `
    )
    .join("");

  const metrics = result.technicalSummary;
  const bodyContent = `
    <div class="header">
      <div>
        <div class="brand">DatePe Profile Photo Analyzer</div>
        <h1>Profile Photo Audit Report</h1>
        <p class="muted">File: ${safeName} &middot; Mode: ${escapeHtml(safeMode)} &middot; Generated: ${escapeHtml(generatedAt)}</p>
      </div>
      <div class="score-box">
        <div class="score-num">${result.score}/10</div>
        <div class="verdict">${escapeHtml(result.verdict)}</div>
        <div class="muted">Rubric: ${result.rawScoreOutOf100}/100</div>
      </div>
    </div>

    ${
      result.warning
        ? `<div class="fairness" style="border-color:#fde68a;background:#fffbeb;margin-top:0;margin-bottom:16px;"><strong>Partial Mode Notice:</strong> ${escapeHtml(result.warning)}</div>`
        : ""
    }

    <div class="grid">
      <div class="card">
        <h2>Strengths</h2>
        ${renderPrintableList(result.strengths, "No standout strengths flagged.")}
      </div>
      <div class="card">
        <h2>Weaknesses</h2>
        ${renderPrintableList(result.weaknesses, "No major weaknesses detected.")}
      </div>
      <div class="card">
        <h2>How To Improve</h2>
        ${renderPrintableList(result.improvements, "No changes required.")}
      </div>
    </div>

    <h2 style="font-size:15px;margin:22px 0 6px;">Factor Breakdown (9 Displayed &rarr; 7 Weighted Rubric)</h2>
    <table>
      <thead>
        <tr>
          <th>Displayed Factor</th>
          <th>Rubric Group &amp; Weight</th>
          <th>Score</th>
          <th>Explanation</th>
        </tr>
      </thead>
      <tbody>${factorRows}</tbody>
    </table>

    <h2 style="font-size:15px;margin:22px 0 6px;">Measured Technical Signals (Sharp)</h2>
    <div class="metrics">
      <div class="metric-cell"><span class="metric-label">Dimensions</span><strong>${metrics.width} &times; ${metrics.height}px</strong></div>
      <div class="metric-cell"><span class="metric-label">Megapixels</span><strong>${metrics.megapixels.toFixed(2)} MP</strong></div>
      <div class="metric-cell"><span class="metric-label">Blur Variance</span><strong>${metrics.blurLaplacianVariance.toFixed(1)}</strong></div>
      <div class="metric-cell"><span class="metric-label">Mean Luminance</span><strong>${metrics.meanLuminance.toFixed(1)} / 255</strong></div>
      <div class="metric-cell"><span class="metric-label">Dynamic Range</span><strong>${metrics.dynamicRange.toFixed(1)}</strong></div>
      <div class="metric-cell"><span class="metric-label">Clipped Highlights</span><strong>${(metrics.clippedHighlightsRatio * 100).toFixed(1)}%</strong></div>
      <div class="metric-cell"><span class="metric-label">Clipped Shadows</span><strong>${(metrics.clippedShadowsRatio * 100).toFixed(1)}%</strong></div>
      <div class="metric-cell"><span class="metric-label">Center/Edge Contrast</span><strong>${metrics.centerToEdgeContrastRatio.toFixed(2)}</strong></div>
    </div>

    <div class="fairness">
      <strong>Fairness &amp; Privacy Note:</strong> ${escapeHtml(result.fairnessNote)}
    </div>
  `;

  return wrapPrintableHtmlDocument(
    `DatePe Profile Photo Report - ${fileName || "profile-photo"}`,
    bodyContent
  );
}

export function buildComparePrintableReportHtml(
  compareResult: CompareResult
): string {
  const generatedAt = new Date().toLocaleString();
  const rankedRows = compareResult.rankedPhotos
    .map((item, index) => {
      const tieNote = getTieBreakerNote(compareResult.rankedPhotos, index);
      const edgeNote = getComparedAdvantageSummary(
        compareResult.rankedPhotos,
        index
      );
      return `
        <tr>
          <td><strong>#${item.rank}</strong></td>
          <td><strong>${escapeHtml(item.label)}</strong><br/><span class="muted">${escapeHtml(item.fileName)}</span></td>
          <td><strong>${item.result.score}/10</strong><br/><span class="muted">${item.result.rawScoreOutOf100}/100</span></td>
          <td>${escapeHtml(item.result.verdict)}</td>
          <td>
            ${escapeHtml(item.rankReason)}
            ${edgeNote ? `<br/><span class="muted">${escapeHtml(edgeNote)}</span>` : ""}
            ${tieNote ? `<br/><strong>Tie-breaker:</strong> ${escapeHtml(tieNote)}` : ""}
          </td>
        </tr>
      `;
    })
    .join("");

  const detailSections = compareResult.rankedPhotos
    .map(
      (item) => `
      <div class="card">
        <h2>#${item.rank} &mdash; ${escapeHtml(item.label)} (${escapeHtml(item.fileName)}) &middot; ${item.result.score}/10 (${escapeHtml(item.result.verdict)})</h2>
        <div class="grid" style="margin:10px 0 0;">
          <div>
            <strong>Strengths</strong>
            ${renderPrintableList(item.result.strengths, "None flagged.")}
          </div>
          <div>
            <strong>Weaknesses</strong>
            ${renderPrintableList(item.result.weaknesses, "None flagged.")}
          </div>
          <div>
            <strong>How To Improve</strong>
            ${renderPrintableList(item.result.improvements, "No changes needed.")}
          </div>
        </div>
      </div>
    `
    )
    .join("");

  const bodyContent = `
    <div class="header">
      <div>
        <div class="brand">DatePe Profile Photo Analyzer</div>
        <h1>3-Photo Comparison &amp; Ranking Report</h1>
        <p class="muted">Ranked most likeable to least &middot; Generated: ${escapeHtml(generatedAt)}</p>
      </div>
      <div class="score-box">
        <div class="score-num">${compareResult.rankedPhotos[0]?.result.score ?? "-"}/10</div>
        <div class="verdict">Top Pick: ${escapeHtml(compareResult.rankedPhotos[0]?.label ?? "-")}</div>
      </div>
    </div>

    <div class="card">
      <h2>Ranking Summary</h2>
      <p style="margin:0;font-size:13.5px;">${escapeHtml(compareResult.summary)}</p>
    </div>

    <h2 style="font-size:15px;margin:20px 0 6px;">Order &amp; Score Comparison</h2>
    <table>
      <thead>
        <tr>
          <th>Rank</th>
          <th>Photo</th>
          <th>Score</th>
          <th>Verdict</th>
          <th>Ranking Reason &amp; Tie-Breaker</th>
        </tr>
      </thead>
      <tbody>${rankedRows}</tbody>
    </table>

    <h2 style="font-size:15px;margin:22px 0 8px;">Per-Photo Coaching Details</h2>
    ${detailSections}

    <div class="fairness">
      <strong>Fairness &amp; Privacy Note:</strong> ${escapeHtml(compareResult.fairnessNote)}
    </div>
  `;

  return wrapPrintableHtmlDocument(
    "DatePe 3-Photo Comparison Report",
    bodyContent
  );
}

function triggerHtmlReportOutput(
  html: string,
  downloadFileName: string
): "printed" | "downloaded" {
  const reportWindow = window.open("", "_blank", "noopener,noreferrer");

  if (reportWindow) {
    reportWindow.document.open();
    reportWindow.document.write(html);
    reportWindow.document.close();
    reportWindow.focus();
    setTimeout(() => {
      try {
        reportWindow.print();
      } catch {
        // User can use the on-page Print / Save as PDF button.
      }
    }, 250);
    return "printed";
  }

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = downloadFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return "downloaded";
}

export function openPrintableReport(
  result: ScoringResult,
  fileName: string
): "printed" | "downloaded" {
  const safeSlug = (fileName || "photo").replace(/[^a-zA-Z0-9._-]+/g, "-");
  return triggerHtmlReportOutput(
    buildPrintableReportHtml(result, fileName),
    `datepe-report-${safeSlug}.html`
  );
}

export function openComparePrintableReport(
  compareResult: CompareResult
): "printed" | "downloaded" {
  return triggerHtmlReportOutput(
    buildComparePrintableReportHtml(compareResult),
    "datepe-compare-report.html"
  );
}
