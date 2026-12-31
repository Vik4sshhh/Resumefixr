import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Target,
  Download,
  Image as ImageIcon,
  Share2,
} from 'lucide-react';
import { parseResumeFile, analyzeResumeText, ResumeParseError } from '../lib/fileParser';
import type { ATSAnalysisResult } from '../lib/atsScorer';
import { ANALYTICS_EVENTS, buildWhatsAppUrl } from '../data/site';
import { trackEvent } from '../lib/analytics';

export default function AtsChecker() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stageLabel, setStageLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ATSAnalysisResult | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const runAnalysis = async (selectedFile: File, jdText: string) => {
    setError(null);
    setResult(null);
    setIsAnalyzing(true);
    setProgress(10);
    setStageLabel('Preparing local parser...');

    trackEvent(ANALYTICS_EVENTS.ATS_STARTED, {
      file_ext: selectedFile.name.split('.').pop()?.toLowerCase() || 'unknown',
      has_jd: jdText.trim().length >= 20,
    });

    try {
      const parsed = await parseResumeFile(selectedFile, (pct, stage) => {
        setProgress(pct);
        setStageLabel(stage);
      });

      const analysis = analyzeResumeText(parsed.text, jdText, {
        pageCount: parsed.pageCount,
        fileType: parsed.fileType,
        hasColumnRisk: parsed.hasColumnRisk,
      });

      setProgress(100);
      setStageLabel('Analysis complete');
      setResult(analysis);

      trackEvent(ANALYTICS_EVENTS.ATS_COMPLETED, {
        score_bucket:
          analysis.totalScore >= 80
            ? '80-100'
            : analysis.totalScore >= 65
            ? '65-79'
            : analysis.totalScore >= 45
            ? '45-64'
            : '0-44',
        has_jd: Boolean(analysis.jdAnalysis),
      });
    } catch (err) {
      if (err instanceof ResumeParseError) {
        setError(err.message);
      } else {
        setError('Something went wrong while reading this file. Please try a standard text-based PDF or DOCX.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelect = (selected: File | undefined | null) => {
    if (!selected) return;
    setFile(selected);
    void runAnalysis(selected, jobDescription);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    handleFileSelect(dropped);
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadPdf = () => {
    if (!result) return;
    const win = window.open('', '_blank', 'width=820,height=900');
    if (!win) return;
    const rows = result.categories
      .map(
        (c) =>
          `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600">${c.name}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#2563EB;font-weight:700">${c.score} / ${c.maxScore}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#475569">${c.summary}</td></tr>`
      )
      .join('');
    win.document.write(`<!doctype html><html><head><title>ResumeFixr ATS Report</title><style>body{font-family:system-ui,sans-serif;color:#101828;padding:32px;max-width:760px;margin:auto}h1{margin:0;font-size:22px}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:13px}ul{font-size:13px;line-height:1.6}</style></head><body>
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #2563EB;padding-bottom:12px">
        <div><h1>ResumeFixr ATS Readiness Report</h1><p style="margin:4px 0 0;color:#64748B;font-size:13px">${file?.name || 'Resume'} &bull; ${result.wordCount} words &bull; ~${result.pageCount} page(s)</p></div>
        <div style="text-align:right"><div style="font-size:32px;font-weight:800;color:#2563EB">${result.totalScore}/100</div><div style="font-size:12px;font-weight:600">${result.gradeLabel}</div></div>
      </div>
      <table><thead><tr style="background:#F8FAFC;text-align:left"><th style="padding:8px 12px">Category</th><th style="padding:8px 12px">Score</th><th style="padding:8px 12px">Details</th></tr></thead><tbody>${rows}</tbody></table>
      <h3 style="margin-top:20px;font-size:15px">Identified Strengths</h3><ul>${(result.strengths.length ? result.strengths : ['Upload a fuller resume to surface strengths.']).map((s) => `<li>${s}</li>`).join('')}</ul>
      <h3 style="margin-top:16px;font-size:15px">Actionable Improvements</h3><ul>${(result.improvements.length ? result.improvements : ['Solid baseline!']).map((i) => `<li>${i}</li>`).join('')}</ul>
      <p style="margin-top:24px;font-size:11px;color:#64748B">Note: Estimates ATS readiness locally in your browser; does not represent a universal employer ATS score. https://resumefixr.vikashgupta.online/</p>
      <script>window.onload=()=>{window.print();}</script>
    </body></html>`);
    win.document.close();
  };

  const handleDownloadImage = () => {
    if (!result) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header bar
    ctx.fillStyle = '#101828';
    ctx.fillRect(0, 0, canvas.width, 130);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('ResumeFixr — ATS Readiness Report', 48, 62);
    ctx.fillStyle = '#DBEAFE';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`${file?.name || 'Resume'}  •  ${result.wordCount} words  •  ${result.gradeLabel}`, 48, 98);

    // Score badge
    ctx.fillStyle = '#2563EB';
    ctx.fillRect(850, 28, 180, 74);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.fillText(`${result.totalScore}/100`, 882, 78);

    // Categories
    let y = 185;
    result.categories.forEach((cat) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(48, y - 30, 984, 78);
      ctx.strokeStyle = '#E2E8F0';
      ctx.strokeRect(48, y - 30, 984, 78);

      ctx.fillStyle = '#101828';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(cat.name, 72, y);

      ctx.fillStyle = '#64748B';
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(cat.summary, 72, y + 26);

      ctx.fillStyle = '#2563EB';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(`${cat.score} / ${cat.maxScore}`, 920, y + 10);

      y += 96;
    });

    ctx.fillStyle = '#64748B';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Checked locally at https://resumefixr.vikashgupta.online/ (Zero server storage)', 48, 720);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'ResumeFixr-ATS-Score.png';
    a.click();
  };

  const handleShareChecker = async () => {
    const shareUrl = 'https://resumefixr.vikashgupta.online/#ats-checker';
    const shareText = result
      ? `I just checked my resume on ResumeFixr's free browser-side ATS Checker! Try it here:`
      : `Check your resume ATS score for free in your browser (zero storage) on ResumeFixr:`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'ResumeFixr Free ATS Checker', text: shareText, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
      }
    } catch {}
  };

  const scoreColor =
    !result
      ? 'text-brand-blue'
      : result.totalScore >= 80
      ? 'text-emerald-600'
      : result.totalScore >= 65
      ? 'text-brand-blue'
      : result.totalScore >= 45
      ? 'text-amber-600'
      : 'text-rose-600';

  const strokeColor =
    !result
      ? '#2563EB'
      : result.totalScore >= 80
      ? '#059669'
      : result.totalScore >= 65
      ? '#2563EB'
      : result.totalScore >= 45
      ? '#D97706'
      : '#E11D48';

  const rebuildWaUrl = buildWhatsAppUrl(
    `Hi ResumeFixr, I just checked my resume on the ATS Checker${
      result ? ` (scored ${result.totalScore}/100)` : ''
    } and would like help professionally rebuilding it.`
  );

  return (
    <div id="ats-checker" className="rf-glass-card relative overflow-hidden rounded-3xl p-5 sm:p-8">
      {/* Privacy Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-brand-ink/10 pb-4">
        <div className="flex items-center gap-2 text-xs font-medium text-brand-slate">
          <ShieldCheck className="h-4 w-4 text-brand-blue shrink-0" />
          <span>
            <strong className="text-brand-ink">100% Browser-Side:</strong> Your resume is parsed locally on your device—never uploaded or stored on any server.
          </span>
        </div>
        <span className="inline-flex items-center rounded-full bg-brand-pale px-3 py-1 text-xs font-semibold text-brand-blue">
          Free • No Login Required
        </span>
      </div>

      {/* Upload + JD Input */}
      {!result && (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Dropzone */}
          <div className="lg:col-span-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !isAnalyzing && fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !isAnalyzing) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              aria-label="Upload resume PDF or DOCX"
              className={`group flex min-h-[230px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                isDragging
                  ? 'border-brand-blue bg-brand-pale/40'
                  : 'border-brand-ink/15 bg-brand-cloud/70 hover:border-brand-blue/60 hover:bg-brand-pale/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />

              {isAnalyzing ? (
                <div className="w-full max-w-xs space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-pale text-brand-blue">
                    <Sparkles className="h-6 w-6 animate-pulse" />
                  </div>
                  <p className="font-heading text-sm font-semibold text-brand-ink">{stageLabel}</p>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-brand-ink/10">
                    <div
                      className="h-full rounded-full bg-brand-blue transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-brand-slate">{progress}% complete</p>
                </div>
              ) : (
                <>
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-pale text-brand-blue transition group-hover:scale-105">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <p className="font-heading text-base font-bold text-brand-ink">
                    Drop your resume here, or <span className="text-brand-blue underline">browse file</span>
                  </p>
                  <p className="mt-1.5 text-xs text-brand-slate">
                    Supports text-based <strong>.PDF</strong> and <strong>.DOCX</strong> up to <strong>5 MB</strong>
                  </p>
                  {file && !error && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-brand-ink shadow-sm ring-1 ring-brand-ink/10">
                      <FileText className="h-3.5 w-3.5 text-brand-blue" />
                      <span className="max-w-[200px] truncate">{file.name}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Optional Target Job Description */}
          <div className="flex flex-col justify-between lg:col-span-2">
            <div>
              <label
                htmlFor="target-jd"
                className="flex items-center gap-1.5 font-heading text-sm font-semibold text-brand-ink"
              >
                <Target className="h-4 w-4 text-brand-blue" />
                <span>Target Job Description</span>
                <span className="text-xs font-normal text-brand-slate">(Optional)</span>
              </label>
              <p className="mt-1 text-xs text-brand-slate">
                Paste the job description to unlock exact keyword match & missing skill detection.
              </p>
              <textarea
                id="target-jd"
                rows={6}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste job responsibilities, required skills, or qualifications here..."
                className="mt-2.5 w-full rounded-2xl border border-brand-ink/15 bg-white p-3.5 text-xs leading-relaxed text-brand-ink placeholder:text-brand-slate/70 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
              />
            </div>

            {file && !isAnalyzing && (
              <button
                type="button"
                onClick={() => void runAnalysis(file, jobDescription)}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
              >
                <span>Re-run Analysis</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="space-y-1">
            <p className="font-semibold">Unable to analyze this file</p>
            <p className="text-xs leading-relaxed text-rose-800">{error}</p>
          </div>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-ink/10 pb-5">
            <div className="flex items-center gap-5">
              {/* Circular Score Gauge */}
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="9"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={264}
                    strokeDashoffset={264 - (264 * result.totalScore) / 100}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`font-heading text-2xl font-extrabold ${scoreColor}`}>
                    {result.totalScore}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-slate">
                    / 100
                  </span>
                </div>
              </div>

              <div>
                <span className="inline-flex items-center rounded-full bg-brand-pale px-2.5 py-0.5 text-xs font-semibold text-brand-blue">
                  {result.gradeLabel}
                </span>
                <h3 className="mt-1 font-heading text-xl font-bold text-brand-ink">
                  ATS Readiness Report
                </h3>
                <p className="text-xs text-brand-slate">
                  {file?.name} • {result.wordCount} words • ~{result.pageCount} page(s)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-ink/15 bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink transition hover:border-brand-blue hover:text-brand-blue"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Save PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadImage}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-ink/15 bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink transition hover:border-brand-blue hover:text-brand-blue"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Save Image</span>
              </button>
              <button
                type="button"
                onClick={() => void handleShareChecker()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-ink/15 bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink transition hover:border-brand-blue hover:text-brand-blue"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{copiedShare ? 'Link Copied!' : 'Share Checker'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-ink/15 bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink transition hover:bg-brand-cloud"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Check Another</span>
              </button>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {result.categories.map((cat) => {
              const pct = Math.round((cat.score / cat.maxScore) * 100);
              return (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-brand-ink/10 bg-white p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-brand-ink">{cat.name}</span>
                    <span className="font-heading text-sm font-bold text-brand-blue">
                      {cat.score}/{cat.maxScore}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brand-ink/10">
                    <div
                      className="h-full rounded-full bg-brand-blue"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-brand-slate">{cat.summary}</p>
                </div>
              );
            })}
          </div>

          {/* JD Keyword Match if provided */}
          {result.jdAnalysis && (
            <div className="rounded-2xl border border-brand-ink/10 bg-brand-cloud p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-heading text-sm font-bold text-brand-ink">
                  Target Job Description Keyword Alignment
                </h4>
                <span className="rounded-full bg-brand-pale px-2.5 py-0.5 text-xs font-bold text-brand-blue">
                  {result.jdAnalysis.matchPercentage}% Match
                </span>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-emerald-700">Matched Keywords</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.jdAnalysis.matchedKeywords.length > 0 ? (
                      result.jdAnalysis.matchedKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800"
                        >
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-brand-slate">No strong JD keyword matches found yet.</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-700">Missing / Unmatched Keywords</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.jdAnalysis.missingKeywords.length > 0 ? (
                      result.jdAnalysis.missingKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900"
                        >
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-brand-slate">Great coverage across extracted JD terms!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Strengths & Improvements */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4">
              <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Identified Strengths</span>
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-emerald-950">
                {result.strengths.length > 0 ? (
                  result.strengths.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li>Upload a fuller resume to surface structural strengths.</li>
                )}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4">
              <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span>Actionable Improvements</span>
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-amber-950">
                {result.improvements.length > 0 ? (
                  result.improvements.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li>Solid baseline! Tailor keywords for each target role before applying.</li>
                )}
              </ul>
            </div>
          </div>

          {/* Low-score CTA */}
          {result.needsProfessionalHelp && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-brand-ink p-5 text-white sm:flex-row sm:items-center">
              <div>
                <p className="font-heading text-base font-bold">
                  Need help improving your resume? Let ResumeFixr professionally rebuild it.
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Starting at ₹400 for Freshers and ₹600 for Professionals—built targeting 75+ on our ATS assessment.
                </p>
              </div>
              <a
                href={rebuildWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-track={ANALYTICS_EVENTS.WHATSAPP_CLICKED}
                data-track-label="ats_low_score_cta"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
              >
                <span>Rebuild on WhatsApp</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          )}

          {/* Honest Methodology Disclaimer */}
          <p className="text-[11px] leading-relaxed text-brand-slate">
            <strong>Methodology Note:</strong> This score estimates ATS readability, section structure, impact phrasing, and keyword alignment using transparent client-side heuristics. It does not represent a universal score from third-party employer ATS platforms.
          </p>
        </div>
      )}
    </div>
  );
}
