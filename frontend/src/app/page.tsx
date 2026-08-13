"use client";

import { useState } from "react";

const CODE_PRESETS = [
  {
    name: "JS Total Calculator",
    code: `function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }
  return total;
}`,
  },
  {
    name: "Python Async API",
    code: `import asyncio, requests

async function fetch_user_data(user_ids):
    results = []
    for uid in user_ids:
        # Blocking call inside async loop
        res = requests.get(f"https://api.example.com/users/{uid}")
        results.append(res.json())
    return results`,
  },
  {
    name: "React State Mutator",
    code: `function UserList({ users }) {
  const [list, setList] = useState(users);
  
  const addUser = (newUser) => {
    // Direct state mutation bug
    list.push(newUser);
    setList(list);
  };
  
  return <div>{list.length} users</div>;
}`,
  },
];

interface ReviewResult {
  analysis: string;
  issues: string[];
  report: string;
}

export default function Home() {
  const [code, setCode] = useState(CODE_PRESETS[0].code);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const reviewCode = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const primaryUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/review";
      let response: Response;
      try {
        response = await fetch(primaryUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
      } catch {
        // Fallback to localhost if 127.0.0.1 fails due to network/DNS configuration
        const fallbackUrl = primaryUrl.includes("127.0.0.1")
          ? "http://localhost:8000/review"
          : "http://127.0.0.1:8000/review";
        response = await fetch(fallbackUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
      }

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }
      const data: ReviewResult = await response.json();
      setResult(data);
    } catch (err: unknown) {
      console.error("Error performing code review:", err);
      setErrorMsg("Unable to connect to backend server at http://127.0.0.1:8000. Ensure FastAPI backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyReport = () => {
    if (!result) return;
    const fullText = `### Code Review Analysis\n${result.analysis}\n\n### Issues\n${result.issues?.join("\n")}\n\n### Full Report\n${result.report}`;
    navigator.clipboard.writeText(fullText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleClear = () => {
    setCode("");
    setResult(null);
    setErrorMsg("");
  };

  const lineCount = code.split("\n").length;
  const charCount = code.length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-bold text-lg">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-slate-900 text-lg tracking-tight">
                  LangGraph Code Agent
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-500">ChatGPT-Style AI Code Inspector</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleClear}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition"
            >
              Clear Canvas
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Code Input Editor */}
          <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm shadow-slate-200/50 overflow-hidden flex flex-col transition-all">
            {/* Input Header Toolbar */}
            <div className="bg-slate-50/80 px-4 py-3 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-rose-400 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block"></span>
                <span className="text-xs font-mono text-slate-500 ml-2">code_snippet.js</span>
              </div>

              <div className="flex items-center space-x-3 text-xs text-slate-500 font-mono">
                <span>{lineCount} lines</span>
                <span>•</span>
                <span>{charCount} chars</span>
                <button
                  onClick={handleCopyCode}
                  className="ml-2 text-slate-600 hover:text-indigo-600 transition flex items-center space-x-1 bg-white px-2 py-1 rounded border border-slate-200 shadow-2xs"
                  title="Copy Code"
                >
                  {copiedCode ? (
                    <span className="text-emerald-600 font-sans font-medium">Copied!</span>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span className="font-sans">Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Code Input Textarea */}
            <div className="p-4 bg-slate-900 relative">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-[400px] bg-transparent text-slate-100 font-mono text-sm leading-relaxed focus:outline-none resize-none selection:bg-indigo-500/30 selection:text-white"
                placeholder="Paste or write your code here..."
                spellCheck={false}
              />
            </div>

            {/* Sample Presets & Review Action Button */}
            <div className="p-4 bg-white border-t border-slate-200/80 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                  Quick Sample Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {CODE_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => setCode(preset.code)}
                      className="text-xs font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-indigo-200 transition"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={reviewCode}
                disabled={loading || !code.trim()}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 active:scale-[0.99] disabled:opacity-60 text-white font-semibold py-3 px-6 rounded-xl shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Analyzing Code...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-indigo-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                    <span>Start AI Review</span>
                  </>
                )}
              </button>

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2">
                  <svg className="w-4 h-4 shrink-0 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          </section>

          {/* Right Column: ChatGPT Output Thread */}
          <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm shadow-slate-200/50 overflow-hidden flex flex-col min-h-[580px]">
            {/* Output Header Toolbar */}
            <div className="bg-slate-50/80 px-4 py-3 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                  AI
                </div>
                <span className="font-semibold text-slate-800 text-sm">Review Assistant</span>
              </div>

              {result && (
                <button
                  onClick={handleCopyReport}
                  className="text-xs font-medium text-slate-600 hover:text-indigo-600 flex items-center space-x-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 hover:border-indigo-200 shadow-2xs transition"
                >
                  {copiedReport ? (
                    <span className="text-emerald-600">Report Copied!</span>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <span>Copy Full Report</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Response Content Container */}
            <div className="p-6 flex-1 overflow-y-auto">
              {!result && !loading && (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4 space-y-6">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  
                  <div className="space-y-2 max-w-sm">
                    <h3 className="font-bold text-slate-800 text-lg">ChatGPT AI Code Assistant</h3>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Select a sample preset or enter custom code on the left canvas, then click <strong className="text-slate-700">&quot;Start AI Review&quot;</strong>.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 w-full max-w-xs text-left">
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-600 flex items-center space-x-2">
                      <span className="text-indigo-500 font-bold">⚡</span>
                      <span>Detect performance bottlenecks</span>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-600 flex items-center space-x-2">
                      <span className="text-amber-500 font-bold">🛡️</span>
                      <span>Identify bugs & security anti-patterns</span>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-600 flex items-center space-x-2">
                      <span className="text-emerald-500 font-bold">✨</span>
                      <span>Generate refactored recommendations</span>
                    </div>
                  </div>
                </div>
              )}

              {loading && (
                <div className="space-y-6 py-8">
                  <div className="flex items-center space-x-3 p-4 bg-indigo-50/70 border border-indigo-100 rounded-xl">
                    <div className="w-5 h-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
                    <span className="text-xs font-semibold text-indigo-900">
                      LangGraph agent executing nodes: Analyzer → Issue Finder → Report Generator
                    </span>
                  </div>

                  <div className="space-y-4 animate-pulse">
                    <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-20 bg-slate-100 rounded-xl"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                    <div className="h-32 bg-slate-100 rounded-xl"></div>
                  </div>
                </div>
              )}

              {result && !loading && (
                <div className="space-y-6 text-slate-800">
                  {/* Analysis Card */}
                  <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-5 space-y-2">
                    <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-sm">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>Analysis Overview</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {result.analysis}
                    </p>
                  </div>

                  {/* Issues Card */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-amber-700 font-semibold text-sm">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span>Detected Issues ({result.issues?.length || 0})</span>
                    </div>

                    {result.issues && result.issues.length > 0 ? (
                      <div className="space-y-2">
                        {result.issues.map((issue: string, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-start space-x-2.5"
                          >
                            <span className="w-4 h-4 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed">{issue.replace(/^-\s*/, "")}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                        No critical issues detected in this snippet.
                      </div>
                    )}
                  </div>

                  {/* Full Report Card */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-slate-900 font-semibold text-sm">
                      <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Full Recommendations & Refactoring Report</span>
                    </div>

                    <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 border border-slate-800 font-mono text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto selection:bg-indigo-500/30 shadow-inner">
                      {result.report}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

