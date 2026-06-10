import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function calculateScore(form, wikiData) {
  const companyName = form.company.trim().toLowerCase();
  const industry = form.industry.trim().toLowerCase();
  const notes = form.notes.trim().toLowerCase();

  const wikiText = `${wikiData?.title || ""} ${wikiData?.description || ""} ${
    wikiData?.extract || ""
  }`.toLowerCase();

  const companyBaseScores = {
    nvidia: 89,
    openai: 88,
    databricks: 84,
    spacex: 83,
    stripe: 82,
    microsoft: 81,
    snowflake: 80,
    google: 80,
    alphabet: 80,
    amazon: 78,
    amd: 78,
    apple: 77,
    meta: 76,
    salesforce: 72,
    adobe: 71,
    oracle: 70,
    tesla: 68,
    uber: 66,
    airbnb: 65,
    intel: 64,
    netflix: 63,
    ibm: 62,
  };

  let score = companyBaseScores[companyName] || 60;

  if (form.website.trim()) score += 2;
  if (form.industry.trim()) score += 3;
  if (form.location.trim()) score += 1;
  if (form.notes.trim().length > 30) score += 3;
  if (wikiData?.extract) score += 2;
  if (wikiData?.thumbnail) score += 1;

  const highGrowthKeywords = [
    "artificial intelligence",
    "machine learning",
    "generative ai",
    "gpu",
    "semiconductor",
    "cloud computing",
    "data platform",
    "robotics",
    "cybersecurity",
    "fintech",
    "payments",
    "space",
    "biotechnology",
    "automation",
    "infrastructure",
    "enterprise software",
    "developer platform",
  ];

  highGrowthKeywords.forEach((keyword) => {
    if (industry.includes(keyword) || notes.includes(keyword) || wikiText.includes(keyword)) {
      score += 1;
    }
  });

  const riskKeywords = [
    "lawsuit",
    "controversy",
    "investigation",
    "bankruptcy",
    "layoffs",
    "losses",
    "regulation",
    "competition",
    "decline",
  ];

  riskKeywords.forEach((keyword) => {
    if (wikiText.includes(keyword) || notes.includes(keyword)) {
      score -= 2;
    }
  });

  return Math.max(45, Math.min(score, 94));
}

async function fetchWikipediaData(companyName) {
  const cleanedName = companyName.trim();

  const knownCompanyPages = {
    tesla: "Tesla, Inc.",
    apple: "Apple Inc.",
    microsoft: "Microsoft",
    nvidia: "Nvidia",
    google: "Google",
    alphabet: "Alphabet Inc.",
    amazon: "Amazon (company)",
    meta: "Meta Platforms",
    facebook: "Meta Platforms",
    netflix: "Netflix",
    stripe: "Stripe, Inc.",
    openai: "OpenAI",
    spacex: "SpaceX",
    salesforce: "Salesforce",
    adobe: "Adobe Inc.",
    oracle: "Oracle Corporation",
    ibm: "IBM",
    intel: "Intel",
    amd: "Advanced Micro Devices",
    uber: "Uber",
    airbnb: "Airbnb",
    databricks: "Databricks",
    snowflake: "Snowflake Inc.",
  };

  const pageTitle = knownCompanyPages[cleanedName.toLowerCase()] || cleanedName;

  async function getSummary(title) {
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      title
    )}`;

    const response = await fetch(summaryUrl);

    if (!response.ok) {
      return null;
    }

    return response.json();
  }

  let summaryData = await getSummary(pageTitle);

  if (!summaryData) {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      `${cleanedName} company`
    )}&format=json&origin=*`;

    const searchResponse = await fetch(searchUrl);

    if (!searchResponse.ok) {
      throw new Error("Wikipedia search failed.");
    }

    const searchData = await searchResponse.json();
    const firstResult = searchData?.query?.search?.[0];

    if (!firstResult) {
      return null;
    }

    summaryData = await getSummary(firstResult.title);

    if (!summaryData) {
      return null;
    }
  }

  return {
    title: summaryData.title,
    description: summaryData.description || "No description available",
    extract: summaryData.extract || "No summary available",
    pageUrl: summaryData.content_urls?.desktop?.page || "",
    thumbnail: summaryData.thumbnail?.source || "",
    source: "Wikipedia",
    fetchedAt: new Date().toLocaleString(),
  };
}

function createReport(form, wikiData) {
  const companyName = form.company.trim() || "This company";
  const score = calculateScore(form, wikiData);

  const summary = wikiData?.extract
    ? `${wikiData.extract} Based on the available public context, ${companyName} shows signals that can be evaluated across market relevance, business model clarity, competitive positioning, and execution risk.`
    : `${companyName} does not have a confirmed live public summary available in this search. The report is generated from the user-provided context and should be treated as a preliminary research note.`;

  return {
    score,
    summary,
    growth: [
      wikiData?.description
        ? `Public profile identified: ${wikiData.description}`
        : "Company context can be evaluated from user-provided information",
      form.website.trim()
        ? `Website/domain provided for further research: ${form.website.trim()}`
        : "Website not provided — adding a verified company domain would improve analysis quality",
      form.industry.trim()
        ? `Industry context available: ${form.industry.trim()}`
        : "Industry context missing — classification would improve signal quality",
      "Public company summary can support faster first-pass research and opportunity screening",
    ],
    risks: [
      "Live data is currently limited to public Wikipedia enrichment and user-provided context",
      "Financial, funding, hiring, and news signals are not connected yet",
      "Opportunity score is heuristic-based and should not be treated as investment advice",
      "Further validation is needed through company website, recent news, competitors, and filings",
    ],
    nextSteps: [
      "Verify the company website and official product positioning",
      "Compare the company against 3–5 competitors in the same industry",
      "Check recent news, funding, hiring activity, and customer traction",
      "Use this report as a first-pass screen before deeper due diligence",
    ],
    wikiData,
  };
}

function getPriority(score) {
  if (score >= 85) {
    return {
      label: "High Priority",
      color: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
    };
  }

  if (score >= 70) {
    return {
      label: "Watchlist",
      color: "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
    };
  }

  if (score >= 50) {
    return {
      label: "Needs Review",
      color: "text-amber-300 bg-amber-400/10 border-amber-400/20",
    };
  }

  return {
    label: "Low Priority",
    color: "text-slate-300 bg-slate-400/10 border-slate-400/20",
  };
}

function ScoreGauge({ score }) {
  const color = score >= 75 ? "#22D3EE" : score >= 50 ? "#6366F1" : "#F59E0B";
  const label = score >= 75 ? "Strong" : score >= 50 ? "Moderate" : "Cautious";

  return (
    <div className="flex flex-col items-center">
      <div
        className="h-36 w-36 rounded-full flex items-center justify-center"
        style={{
          background: `conic-gradient(${color} ${score * 3.6}deg, #1E2D4A 0deg)`,
          boxShadow: `0 0 28px ${color}33`,
        }}
      >
        <div className="h-28 w-28 rounded-full bg-[#111827] flex flex-col items-center justify-center">
          <span className="text-4xl font-bold font-mono text-white">{score}</span>
          <span className="text-xs text-slate-500 tracking-widest">/100</span>
        </div>
      </div>

      <p className="mt-3 text-xs font-semibold uppercase tracking-widest" style={{ color }}>
        {label} Opportunity
      </p>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl bg-[#111827] border border-[#1A2340] p-4">
      <p className="text-xs uppercase tracking-widest text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, type = "text", textarea = false }) {
  return (
    <div className={textarea ? "md:col-span-2" : ""}>
      <label className="block text-xs font-semibold tracking-widest uppercase text-slate-400 mb-2">
        {label}
      </label>

      {textarea ? (
        <textarea
          rows="4"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-lg bg-[#0D1526] border border-[#1E2D4A] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500 resize-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-lg bg-[#0D1526] border border-[#1E2D4A] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500"
        />
      )}
    </div>
  );
}

function SignalList({ title, items, color }) {
  return (
    <div className="rounded-xl bg-[#111827] border border-[#1A2340] p-5">
      <h3 className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color }}>
        {title}
      </h3>

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3 text-sm text-slate-300 leading-relaxed">
            <span
              className="mt-2 h-1.5 w-1.5 rounded-full flex-shrink-0"
              style={{ background: color }}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NavButton({ label, view, activeView, setActiveView }) {
  const isActive = activeView === view;

  return (
    <button
      type="button"
      onClick={() => setActiveView(view)}
      className={
        isActive
          ? "text-white border-b border-cyan-300 pb-1"
          : "text-slate-400 hover:text-white pb-1"
      }
    >
      {label}
    </button>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState("analyze");

  const [form, setForm] = useState({
    company: "",
    industry: "",
    location: "",
    website: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [savedReports, setSavedReports] = useState([]);
  const [savedMessage, setSavedMessage] = useState("");

  const sortedReports = [...savedReports].sort((a, b) => b.score - a.score);
  const topReport = sortedReports[0];

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    const { data, error } = await supabase
      .from("company_reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading reports:", error);
      setSavedReports([]);
      return;
    }

    const formattedReports = data.map((report) => ({
      id: report.id,
      company: report.company_name,
      industry: report.industry || "Uncategorized",
      location: report.location,
      website: report.website,
      score: report.score || 0,
      summary: report.summary,
      source: report.source || "Supabase",
      date: new Date(report.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    }));

    setSavedReports(formattedReports);
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function analyzeCompany() {
    if (!form.company.trim()) return;

    setLoading(true);
    setResults(null);
    setError("");
    setSavedMessage("");

    try {
      const wikiData = await fetchWikipediaData(form.company.trim());
      const generatedReport = createReport(form, wikiData);
      setResults(generatedReport);
    } catch (err) {
      console.error(err);

      const fallbackReport = createReport(form, null);
      setResults(fallbackReport);
      setError("Live Wikipedia data could not be fetched. Showing fallback analysis.");
    } finally {
      setLoading(false);
    }
  }

  async function saveReport() {
    if (!results) {
      alert("Please analyze a company first.");
      return;
    }

    const companyName = form.company.trim() || "Untitled Company";

    const reportToSave = {
      company_name: companyName,
      industry: form.industry.trim() || results.wikiData?.description || "Uncategorized",
      location: form.location.trim() || null,
      website: form.website.trim() || null,
      score: results.score,
      summary: results.summary,
      source: results.wikiData?.source || "Fallback analysis",
    };

    const { error } = await supabase.from("company_reports").insert([reportToSave]);

    if (error) {
      console.error("Error saving report:", error);
      alert("Report could not be saved to Supabase.");
      return;
    }

    setSavedMessage(`${companyName} report saved to Supabase.`);
    await loadReports();
    setActiveView("saved");
  }

  function clearSavedReports() {
    setSavedReports([]);
    setSavedMessage("Report list cleared from this view. Supabase data was not deleted.");
  }

  return (
    <div className="min-h-screen bg-[#0A0F1E] text-white">
      <header className="border-b border-[#1A2340] bg-[#0A0F1E]/90 sticky top-0 z-10 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center font-bold">
              S
            </div>

            <div>
              <p className="font-bold text-lg">SignalStack AI</p>
              <p className="text-xs text-slate-500">Company Intelligence Workspace</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            <NavButton
              label="Analyze"
              view="analyze"
              activeView={activeView}
              setActiveView={setActiveView}
            />

            <NavButton
              label="Saved Reports"
              view="saved"
              activeView={activeView}
              setActiveView={setActiveView}
            />

            <NavButton
              label="Workflow"
              view="workflow"
              activeView={activeView}
              setActiveView={setActiveView}
            />

            <span className="px-3 py-1 rounded-full bg-[#111827] border border-[#1A2340] text-cyan-300 text-xs">
              Supabase Connected
            </span>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {activeView === "analyze" && (
          <>
            <section className="mb-10">
              <p className="text-cyan-300 text-xs uppercase tracking-widest font-semibold mb-3">
                AI-assisted company research
              </p>

              <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-4xl">
                Company signal research, scored in minutes.
              </h1>

              <p className="mt-5 text-slate-400 text-lg max-w-3xl leading-relaxed">
                Analyze company context, fetch public company summaries, identify growth signals,
                flag risks, and save structured research reports into Supabase.
              </p>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <StatCard
                label="Reports Generated"
                value={savedReports.length > 0 ? savedReports.length : "—"}
              />

              <StatCard
                label="Avg Opportunity Score"
                value={
                  savedReports.length > 0
                    ? Math.round(
                        savedReports.reduce((sum, report) => sum + report.score, 0) /
                          savedReports.length
                      )
                    : "—"
                }
              />

              <StatCard
                label="Backend"
                value={savedReports.length > 0 || results ? "Supabase" : "—"}
              />
            </section>

            <section className="rounded-2xl bg-[#111827] border border-[#1A2340] p-6 md:p-8 mb-10">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Company Research Input</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Enter a company name. SignalStack fetches a live public summary and stores saved
                  reports in Supabase PostgreSQL.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField
                  label="Company Name"
                  value={form.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  placeholder="e.g. Tesla, OpenAI, Nvidia"
                />

                <InputField
                  label="Industry"
                  value={form.industry}
                  onChange={(e) => updateField("industry", e.target.value)}
                  placeholder="e.g. Electric Vehicles / AI"
                />

                <InputField
                  label="Location"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g. Austin, TX"
                />

                <InputField
                  label="Website"
                  type="url"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="e.g. https://tesla.com"
                />

                <InputField
                  label="Notes / Context"
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Funding stage, recent news, why you are evaluating this company..."
                  textarea
                />
              </div>

              <button
                type="button"
                onClick={analyzeCompany}
                disabled={loading || !form.company.trim()}
                className="mt-6 w-full rounded-xl py-4 font-semibold bg-gradient-to-r from-indigo-500 to-cyan-400 text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? "Fetching live data and analyzing..." : "Analyze Company"}
              </button>
            </section>

            {error && (
              <div className="mb-6 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-300">
                {error}
              </div>
            )}

            {results && (
              <section className="space-y-6 mb-12">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-500">
                      Research Report
                    </p>
                    <h2 className="text-2xl font-bold">{form.company || "Company"} Analysis</h2>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                    {savedMessage && (
                      <p className="text-xs text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 rounded-lg px-3 py-2">
                        {savedMessage}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={saveReport}
                      className="rounded-lg border border-cyan-400/40 px-5 py-2.5 text-sm text-cyan-300 hover:bg-cyan-400/10 cursor-pointer"
                    >
                      Save Report
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="rounded-2xl bg-[#111827] border border-[#1A2340] p-6 flex items-center justify-center">
                    <ScoreGauge score={results.score} />
                  </div>

                  <div className="md:col-span-2 rounded-2xl bg-[#111827] border border-[#1A2340] p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-500 mb-3">
                      Executive Summary
                    </p>

                    <p className="text-slate-300 leading-relaxed">{results.summary}</p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {[form.industry, form.location, form.website]
                        .filter(Boolean)
                        .map((item) => (
                          <span
                            key={item}
                            className="text-xs px-3 py-1 rounded-full bg-[#1A2340] text-slate-300"
                          >
                            {item}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#111827] border border-[#1A2340] p-6">
                  <p className="text-xs uppercase tracking-widest text-cyan-300 font-semibold mb-4">
                    Live Data Source
                  </p>

                  {results.wikiData ? (
                    <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-5">
                      {results.wikiData.thumbnail ? (
                        <img
                          src={results.wikiData.thumbnail}
                          alt={results.wikiData.title}
                          className="w-28 h-28 object-cover rounded-xl border border-[#1A2340]"
                        />
                      ) : (
                        <div className="w-28 h-28 rounded-xl bg-[#0D1526] border border-[#1A2340] flex items-center justify-center text-3xl font-bold text-cyan-300">
                          {form.company.slice(0, 1).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <h3 className="font-semibold text-lg">{results.wikiData.title}</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          {results.wikiData.description}
                        </p>
                        <p className="text-sm text-slate-400 mt-3">
                          Source: Wikipedia • Fetched at {results.wikiData.fetchedAt}
                        </p>

                        {results.wikiData.pageUrl && (
                          <a
                            href={results.wikiData.pageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block mt-3 text-sm text-cyan-300 hover:underline"
                          >
                            View source page
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">
                      No live Wikipedia summary found. This report used fallback logic based on your
                      input.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SignalList title="Growth Signals" items={results.growth} color="#22D3EE" />
                  <SignalList title="Risk Signals" items={results.risks} color="#F59E0B" />
                </div>

                <div className="rounded-2xl bg-[#111827] border border-[#1A2340] p-6">
                  <p className="text-xs uppercase tracking-widest text-indigo-300 font-semibold mb-4">
                    Recommended Next Steps
                  </p>

                  <ol className="space-y-4">
                    {results.nextSteps.map((step, index) => (
                      <li key={index} className="flex gap-4 text-sm text-slate-300">
                        <span className="h-7 w-7 rounded-full bg-[#1A2340] text-indigo-300 flex items-center justify-center font-bold flex-shrink-0">
                          {index + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            )}
          </>
        )}

        {activeView === "saved" && (
          <section>
            <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-cyan-300 font-semibold mb-3">
                  Saved Reports
                </p>

                <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                  Research comparison
                </h1>

                <p className="mt-4 text-slate-400 max-w-2xl leading-relaxed">
                  Saved reports are stored in Supabase PostgreSQL and sorted by opportunity score so
                  you can compare which companies deserve deeper follow-up.
                </p>
              </div>

              <button
                type="button"
                onClick={clearSavedReports}
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Clear View
              </button>
            </div>

            {savedMessage && (
              <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                {savedMessage}
              </div>
            )}

            {sortedReports.length === 0 && (
              <div className="rounded-2xl bg-[#111827] border border-[#1A2340] p-8 text-center">
                <p className="text-lg font-semibold">No saved reports yet</p>
                <p className="text-sm text-slate-500 mt-2">
                  Analyze a company and click Save Report to start building your comparison table.
                </p>
              </div>
            )}

            {topReport && (
              <div className="mb-6 rounded-2xl bg-[#111827] border border-cyan-400/20 p-6">
                <p className="text-xs uppercase tracking-widest text-cyan-300 font-semibold">
                  Top Opportunity
                </p>

                <div className="mt-3 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">{topReport.company}</h2>
                    <p className="text-sm text-slate-500 mt-1">{topReport.industry}</p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-3xl font-mono font-bold text-cyan-300">
                      {topReport.score}
                    </p>
                    <p className="text-xs text-slate-500">Opportunity Score</p>
                  </div>
                </div>
              </div>
            )}

            {sortedReports.length > 0 && (
              <>
                <div className="mb-8 rounded-2xl bg-[#111827] border border-[#1A2340] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#1A2340]">
                    <h2 className="font-semibold">Company Comparison Table</h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Reports are ranked from highest to lowest opportunity score.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#0D1526] text-slate-400 uppercase tracking-widest text-xs">
                        <tr>
                          <th className="text-left px-5 py-4">Company</th>
                          <th className="text-left px-5 py-4">Industry</th>
                          <th className="text-left px-5 py-4">Score</th>
                          <th className="text-left px-5 py-4">Priority</th>
                          <th className="text-left px-5 py-4">Source</th>
                          <th className="text-left px-5 py-4">Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {sortedReports.map((report) => {
                          const priority = getPriority(report.score);

                          return (
                            <tr key={report.id} className="border-t border-[#1A2340]">
                              <td className="px-5 py-4 font-semibold text-white">
                                {report.company}
                              </td>

                              <td className="px-5 py-4 text-slate-400">{report.industry}</td>

                              <td className="px-5 py-4">
                                <span className="font-mono font-bold text-cyan-300">
                                  {report.score}
                                </span>
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex rounded-full border px-3 py-1 text-xs ${priority.color}`}
                                >
                                  {priority.label}
                                </span>
                              </td>

                              <td className="px-5 py-4 text-slate-500">{report.source}</td>

                              <td className="px-5 py-4 text-slate-500">{report.date}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {sortedReports.map((report) => {
                    const priority = getPriority(report.score);

                    return (
                      <div
                        key={report.id}
                        className="rounded-xl bg-[#111827] border border-[#1A2340] p-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold">{report.company}</h3>
                            <p className="text-sm text-slate-500 mt-1">{report.industry}</p>
                          </div>

                          <span className="font-mono text-cyan-300 font-bold">
                            {report.score}
                          </span>
                        </div>

                        <div className="mt-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs ${priority.color}`}
                          >
                            {priority.label}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3">
                          <p className="text-xs text-slate-600">{report.date}</p>
                          <p className="text-xs text-slate-500">{report.source}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        {activeView === "workflow" && (
          <section className="rounded-2xl bg-[#111827] border border-[#1A2340] p-6 md:p-8">
            <p className="text-xs uppercase tracking-widest text-cyan-300 font-semibold mb-3">
              Workflow
            </p>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              How SignalStack works
            </h1>

            <p className="text-slate-400 max-w-2xl leading-relaxed mb-8">
              This MVP uses live Wikipedia enrichment, heuristic opportunity scoring, and Supabase
              PostgreSQL for saved reports. The next phase can add news APIs, SEC data, and Claude.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                [
                  "01",
                  "Input company context",
                  "Add company name, website, industry, location, and notes.",
                ],
                [
                  "02",
                  "Fetch live public data",
                  "Retrieve a real company summary from Wikipedia when available.",
                ],
                [
                  "03",
                  "Generate signal report",
                  "Create growth signals, risk signals, score, and next-step recommendations.",
                ],
                [
                  "04",
                  "Save to Supabase",
                  "Persist reports in a real PostgreSQL database instead of only local browser state.",
                ],
                [
                  "05",
                  "Compare saved reports",
                  "Rank saved reports by opportunity score and assign priority levels.",
                ],
                [
                  "06",
                  "Prepare for deeper due diligence",
                  "Next sources can include news, filings, funding, hiring, and competitor signals.",
                ],
              ].map(([num, title, desc]) => (
                <div key={num} className="rounded-xl bg-[#0D1526] border border-[#1E2D4A] p-5">
                  <p className="text-cyan-300 font-mono text-sm">{num}</p>
                  <h3 className="font-semibold mt-3">{title}</h3>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}