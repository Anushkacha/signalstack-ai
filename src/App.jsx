import { useState } from "react";

const INITIAL_SAVED_REPORTS = [
  {
    id: 1,
    company: "Stripe",
    industry: "Fintech Infrastructure",
    score: 86,
    date: "Jun 10, 2026",
  },
  {
    id: 2,
    company: "Figure AI",
    industry: "Robotics / AI",
    score: 79,
    date: "Jun 09, 2026",
  },
];

function createMockResult(form) {
  const companyName = form.company.trim() || "This company";
  const industry = form.industry.trim() || "its market";

  return {
    score: 82,
    summary: `${companyName} shows strong opportunity signals in ${industry}. The company appears to have meaningful growth potential based on market positioning, product direction, and strategic relevance. Key risks include competition, execution pressure, and uncertainty around long-term defensibility.`,
    growth: [
      `Strong positioning in ${industry}`,
      "Clear opportunity to expand across adjacent customer segments",
      "Potential for AI/data-driven differentiation",
      "Market timing appears favorable based on current technology adoption trends",
    ],
    risks: [
      "Competitive pressure may increase as the market matures",
      "Execution risk around scaling product, team, and customer acquisition",
      "Customer concentration or unclear revenue quality may need deeper review",
      "Long-term defensibility still needs validation",
    ],
    nextSteps: [
      "Review the company website, product positioning, and customer segments",
      "Compare against 3–5 direct competitors",
      "Identify recent funding, partnerships, hiring signals, or customer wins",
      "Evaluate whether the opportunity is short-term traction or long-term durable advantage",
    ],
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
  const [savedReports, setSavedReports] = useState(INITIAL_SAVED_REPORTS);
  const [savedMessage, setSavedMessage] = useState("");

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function analyzeCompany() {
    if (!form.company.trim()) return;

    setLoading(true);
    setResults(null);
    setSavedMessage("");

    setTimeout(() => {
      const generatedResult = createMockResult(form);
      setResults(generatedResult);
      setLoading(false);
    }, 1200);
  }

  function saveReport() {
    if (!results) {
      alert("Please analyze a company first.");
      return;
    }

    const companyName = form.company.trim() || "Untitled Company";

    const newReport = {
      id: Date.now(),
      company: companyName,
      industry: form.industry.trim() || "Uncategorized",
      score: results.score,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    setSavedReports((prev) => [newReport, ...prev]);
    setSavedMessage(`${companyName} report saved successfully.`);
    setActiveView("saved");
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
              MVP Build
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
                Analyze company context, identify growth signals, flag risks, and generate
                next-step recommendations in a structured research workflow.
              </p>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <StatCard label="Reports Generated" value={savedReports.length + 10} />
              <StatCard label="Avg Opportunity Score" value="78" />
              <StatCard label="Risk Flags Found" value="9" />
            </section>

            <section className="rounded-2xl bg-[#111827] border border-[#1A2340] p-6 md:p-8 mb-10">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">Company Research Input</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Add the company details you know. Later, this form will connect to Claude and
                  Supabase.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField
                  label="Company Name"
                  value={form.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  placeholder="e.g. Tesla"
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
                {loading ? "Analyzing company signals..." : "Analyze Company"}
              </button>
            </section>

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
                      {[form.industry, form.location, form.website].filter(Boolean).map((item) => (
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
            <div className="mb-8">
              <p className="text-xs uppercase tracking-widest text-cyan-300 font-semibold mb-3">
                Saved Reports
              </p>

              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                Research history
              </h1>

              <p className="mt-4 text-slate-400 max-w-2xl leading-relaxed">
                Saved company reports are listed here for comparison, follow-up research, and future
                Supabase storage.
              </p>
            </div>

            {savedMessage && (
              <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                {savedMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {savedReports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-xl bg-[#111827] border border-[#1A2340] p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold">{report.company}</h3>
                      <p className="text-sm text-slate-500 mt-1">{report.industry}</p>
                    </div>

                    <span className="font-mono text-cyan-300 font-bold">{report.score}</span>
                  </div>

                  <p className="text-xs text-slate-600 mt-4">{report.date}</p>
                </div>
              ))}
            </div>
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
              SignalStack is designed as a structured company intelligence workflow. The current
              MVP uses frontend state, and the next phase will connect Claude API and Supabase.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                ["01", "Input company context", "Add company details, website, market, and notes."],
                [
                  "02",
                  "Generate signal analysis",
                  "Produce structured growth, risk, and opportunity insights.",
                ],
                [
                  "03",
                  "Save and compare reports",
                  "Build a lightweight research history for follow-up decisions.",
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