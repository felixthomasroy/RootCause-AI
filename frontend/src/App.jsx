
import { useState, useEffect, useRef } from "react";
import {
  ScanSearch,
  History,
  LayoutDashboard,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  LoaderCircle,
  MinusCircle,
  XCircle,
  Clock,
  FileText,
  Search,
  Trash2,
  Globe,
  Cpu,
  ChevronDown,
  ChevronRight,
  Terminal,
  AlertCircle,
  Send,
  Download,
  Layers,
  Activity,
  Menu,
  X,
  Database,
  ShieldCheck,
  Paperclip,
  Plus,
  Sparkles,
  Settings,
  Copy,
  Check,
  Code2,
  ChartNoAxesCombined,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { api } from "./api";
import "./App.css";


const AGENTS = [
  ["analysis", "Understanding the error"],
  ["retrieval", "Finding relevant documentation"],
  ["validation", "Checking evidence"],
  ["research", "Searching external sources"],
  ["diagnosis", "Identifying possible causes"],
  ["review", "Reviewing the solution"],
];

const NAVIGATION = [
  ["investigate", "Investigate", ScanSearch],
  ["history", "History", History],
  ["overview", "Overview", LayoutDashboard],
];

const TECHNOLOGIES = [
  "Auto Detect",
  "Python",
  "JavaScript",
  "Node.js",
  "React",
  "Flutter",
  "Dart",
  "Prisma",
  "PostgreSQL",
  "FastAPI",
  "Docker",
  "Git",
  "Other",
];

const OPERATING_SYSTEMS = [
  "Windows 11",
  "Windows 10",
  "Linux",
  "macOS",
  "Android",
  "iOS",
  "Other",
];

const EXAMPLES = [
  {
    label: "Database connection",
    error: "Prisma P1001: Can't reach database server at port 5432",
    technology: "Prisma",
    version: "Prisma 7, Node.js 24",
    environment: "Neon PostgreSQL, remote database",
  },
  {
    label: "Missing Python module",
    error: "ModuleNotFoundError: No module named 'pandas'",
    technology: "Python",
    version: "Python 3.11",
    environment: "Virtual environment, VS Code",
  },
  {
    label: "Network error",
    error: "Error: connect ECONNREFUSED 127.0.0.1:5432",
    technology: "Node.js",
    version: "Node.js 24",
    environment: "Local PostgreSQL database",
  },
];

const isActive = (job) =>
  ["queued", "running"].includes(job?.status);


function getKeywords(job) {
  const text = [
    job.error_log || "",
    job.environment || "",
    job.report?.summary || "",
    ...(job.report?.root_causes || []).map(
      (cause) => cause.explanation || ""
    ),
  ].join(" ");

  const patterns = [
    /\bP\d{4}\b/g,
    /\bHTTP\s+[45]\d{2}\b/gi,
    /\b(?:ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EADDRINUSE|EACCES|ENOENT)\b/g,
    /\b[A-Za-z]+(?:Error|Exception)\b/g,
    /\b(?:DATABASE_URL|DIRECT_URL|API_KEY|PATH|PYTHONPATH)\b/g,
    /\bport\s+\d{2,5}\b/gi,
    /\b(?:Prisma|PostgreSQL|Node\.js|Flutter|Python|Docker|FastAPI|React|Git|Neon|TensorFlow|CUDA|npm|pip)\b/gi,
  ];

  const matches = patterns.flatMap(
    (pattern) => text.match(pattern) || []
  );

  return [
    ...new Map(
      matches.map((item) => [
        item.toLowerCase(),
        item,
      ])
    ).values(),
  ].slice(0, 9);
}


function plainText(value = "") {
  return String(value)
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\n+/g, " ")
    .trim();
}


function shorten(value, limit = 48) {
  const text = plainText(value);
  const words = text.split(/\s+/);

  if (words.length <= limit) return text;

  return words.slice(0, limit).join(" ") + "…";
}


function highlightText(text, keywords) {
  if (typeof text !== "string" || !keywords.length) {
    return text;
  }

  const escaped = [...keywords]
    .sort((a, b) => b.length - a.length)
    .map((word) =>
      word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );

  const regex = new RegExp(
    `(${escaped.join("|")})`,
    "gi"
  );

  return text.split(regex).map((part, index) =>
    keywords.some(
      (word) => word.toLowerCase() === part.toLowerCase()
    ) ? (
      <mark className="inline-keyword" key={index}>
        {part}
      </mark>
    ) : (
      part
    )
  );
}


function Highlighted({ text, keywords = [] }) {
  return <>{highlightText(text, keywords)}</>;
}


function Markdown({ children, keywords = [] }) {
  const components = {
    p: ({ children: content }) => (
      <p>
        {Array.isArray(content)
          ? content.map((item, index) => (
              <span key={index}>
                {highlightText(item, keywords)}
              </span>
            ))
          : highlightText(content, keywords)}
      </p>
    ),

    li: ({ children: content }) => (
      <li>
        {Array.isArray(content)
          ? content.map((item, index) => (
              <span key={index}>
                {highlightText(item, keywords)}
              </span>
            ))
          : highlightText(content, keywords)}
      </li>
    ),

    a: ({ href, children: content }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </a>
    ),
  };

  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {children || ""}
      </ReactMarkdown>
    </div>
  );
}


function Panel({ title, icon: Icon, children, action }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div className="heading-group">
          {Icon && <Icon size={19} />}
          <h3>{title}</h3>
        </div>
        {action}
      </div>

      {children}
    </section>
  );
}


function Status({ value = "pending" }) {
  return (
    <span className={`status ${value}`}>
      <span className="status-dot" />
      {value}
    </span>
  );
}


function Metric({ label, value, icon: Icon }) {
  return (
    <div className="metric">
      <div className="metric-label">
        {label}
        {Icon && <Icon size={18} />}
      </div>

      <strong>{value}</strong>
    </div>
  );
}


function PageHeading({ title, description, label }) {
  return (
    <div className="page-heading">
      {label && <div className="eyebrow">{label}</div>}
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}


function AgentActivity({ job }) {
  const progress = job?.progress || {};

  const completed = AGENTS.filter(([key]) =>
    ["completed", "skipped"].includes(progress[key])
  ).length;

  const current = AGENTS.find(
    ([key]) => progress[key] === "running"
  );

  return (
    <Panel title="Investigation progress" icon={Activity}>
      <div className="progress-caption">
        <span>
          {current
            ? current[1]
            : job?.status === "queued"
            ? "Waiting to start"
            : job?.status === "failed"
            ? "Investigation interrupted"
            : "Preparing investigation"}
        </span>

        <strong>{completed}/6</strong>
      </div>

      <div className="progress-track">
        <div
          style={{
            width: `${(completed / 6) * 100}%`,
          }}
        />
      </div>

      <div className="agent-list">
        {AGENTS.map(([key, label]) => {
          const status = progress[key] || "pending";

          const Icon =
            status === "completed"
              ? CheckCircle2
              : status === "running"
              ? LoaderCircle
              : status === "skipped"
              ? MinusCircle
              : status === "failed"
              ? XCircle
              : Circle;

          return (
            <div className="agent-row" key={key}>
              <Icon
                size={18}
                className={`agent-icon ${status} ${
                  status === "running" ? "spin" : ""
                }`}
              />

              <span>{label}</span>

              <Status value={status} />
            </div>
          );
        })}
      </div>
    </Panel>
  );
}


function EvidenceCard({ item }) {
  const validUrl = /^https?:\/\//i.test(
    item.source || ""
  );

  return (
    <details
      className="evidence-card"
      id={`evidence-${item.id}`}
    >
      <summary>
        <span className="citation">{item.id}</span>

        <div className="evidence-title">
          <strong>{item.title}</strong>
          <small>
            {item.technology || "Documentation"}
            {item.cited ? " · Cited in report" : ""}
          </small>
        </div>

        <ChevronDown size={16} />
      </summary>

      <div className="evidence-content">
        <p>{item.text}</p>

        {validUrl && (
          <a
            href={item.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            Read original documentation
            <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </details>
  );
}


function InvestigationReport({
  job,
  onUpdate,
  onFollowUp,
  onNew,
}) {
  const [question, setQuestion] = useState("");
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const evidenceRef = useRef(null);
  const report = job.report || {};
  const keywords = getKeywords(job);
  const causes = report.root_causes || [];

  function jumpToEvidence(id) {
    if (evidenceRef.current) {
      evidenceRef.current.open = true;
    }

    requestAnimationFrame(() => {
      const element = document.getElementById(
        `evidence-${id}`
      );

      if (element) {
        element.open = true;

        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    });
  }

  async function toggleResolved() {
    setBusy(true);
    setError("");

    try {
      await api.resolve(job.id, !job.resolved);
      await onUpdate();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitFollowUp(event) {
    event.preventDefault();

    if (question.trim().length < 3) return;

    setBusy(true);
    setError("");

    try {
      await onFollowUp(job.id, question);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function copySolution() {
    try {
      await navigator.clipboard.writeText(
        report.solution || report.full_report || ""
      );

      setCopied(true);

      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Unable to copy the solution.");
    }
  }

  function downloadReport() {
    const blob = new Blob(
      [report.full_report || ""],
      { type: "text/markdown;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download =
      `rootcause-${job.id.slice(0, 8)}.md`;

    anchor.click();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  return (
    <div className="report-stack report-enter">

      <div className="report-top">
        <div className="report-title">
          <div className="completion-label">
            <CheckCircle2 size={15} />
            Investigation complete
          </div>

          <h1>Diagnostic report</h1>

          <p>
            {job.technology || "Software"} troubleshooting
            analysis
          </p>
        </div>

        <div className="report-actions">
          <button
            className="secondary-button"
            onClick={downloadReport}
          >
            <Download size={16} />
            Export
          </button>

          <button
            className="primary-button"
            onClick={onNew}
          >
            <Plus size={17} />
            New investigation
          </button>
        </div>
      </div>

      {keywords.length > 0 && (
        <div className="keyword-list">
          {keywords.map((keyword) => (
            <span
              className="technical-keyword"
              key={keyword}
            >
              {keyword}
            </span>
          ))}
        </div>
      )}

      <div className="report-meta">
        <span>
          <Clock size={15} />
          {job.duration || 0}s analysis
        </span>

        <span>
          <Layers size={15} />
          {job.evidence_count || 0} evidence chunks
        </span>

        <span>
          <Globe size={15} />
          {job.web_used
            ? "Web research used"
            : "Local knowledge"}
        </span>

        {job.resolved && (
          <Status value="resolved" />
        )}
      </div>

      <Panel title="What went wrong?" icon={AlertCircle}>
        <p className="summary-text">
          <Highlighted
            text={shorten(report.summary, 65)}
            keywords={keywords}
          />
        </p>

        {plainText(report.summary).split(/\s+/).length > 65 && (
          <details className="inline-details">
            <summary>Read complete summary</summary>
            <Markdown keywords={keywords}>
              {report.summary}
            </Markdown>
          </details>
        )}
      </Panel>

      <Panel
        title="Possible root causes"
        icon={ScanSearch}
      >
        <div className="cause-list">
          {causes.length ? (
            causes.map((cause, index) => (
              <div
                className="cause-card"
                key={cause.rank || index}
              >
                <div className="cause-heading">
                  <span className="rank">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h4>{cause.title}</h4>

                  <span
                    className={`confidence ${
                      (cause.confidence || "").toLowerCase()
                    }`}
                  >
                    {cause.confidence || "Unspecified"}
                  </span>
                </div>

                <p className="cause-description">
                  <Highlighted
                    text={shorten(cause.explanation, 42)}
                    keywords={keywords}
                  />
                </p>

                {plainText(cause.explanation)
                  .split(/\s+/).length > 42 && (
                  <details className="inline-details">
                    <summary>More details</summary>

                    <Markdown keywords={keywords}>
                      {cause.explanation}
                    </Markdown>
                  </details>
                )}

                <div className="citation-row">
                  {(cause.citations || []).map((id) => (
                    <button
                      className="citation"
                      key={id}
                      onClick={() => jumpToEvidence(id)}
                    >
                      {id}
                      <ArrowUpRight size={11} />
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <Markdown keywords={keywords}>
              {report.root_causes_markdown}
            </Markdown>
          )}
        </div>

        <p className="confidence-note">
          Confidence labels indicate possible causes,
          not confirmed diagnoses.
        </p>
      </Panel>

      <section className="panel solution-panel">
        <div className="panel-heading">
          <div className="heading-group">
            <div className="solution-icon">
              <Terminal size={19} />
            </div>

            <div>
              <h3>How to fix it</h3>
              <small className="muted">
                Recommended next steps
              </small>
            </div>
          </div>

          <button
            className="secondary-button small-button"
            onClick={copySolution}
          >
            {copied
              ? <Check size={15} />
              : <Copy size={15} />}

            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <Markdown keywords={keywords}>
          {report.solution}
        </Markdown>
      </section>

      <Panel
        title="Verify the solution"
        icon={CheckCircle2}
      >
        <Markdown keywords={keywords}>
          {report.verification}
        </Markdown>
      </Panel>

      {report.additional_information && (
        <details className="simple-details">
          <summary>
            <AlertCircle size={18} />
            <span>Additional information needed</span>
            <ChevronDown size={16} />
          </summary>

          <div className="details-content">
            <Markdown keywords={keywords}>
              {report.additional_information}
            </Markdown>
          </div>
        </details>
      )}

      <section className="resolution-panel">
        <div>
          <h3>
            {job.resolved
              ? "Issue marked as resolved"
              : "Did this solve your issue?"}
          </h3>

          <p>
            {job.resolved
              ? "You can reopen the investigation if needed."
              : "Confirm the fix or continue troubleshooting."}
          </p>
        </div>

        <div className="resolution-actions">
          <button
            className="primary-button"
            disabled={busy}
            onClick={toggleResolved}
          >
            <CheckCircle2 size={17} />
            {job.resolved
              ? "Reopen issue"
              : "Yes, resolved"}
          </button>

          <button
            className="secondary-button"
            onClick={() =>
              setShowFollowUp(!showFollowUp)
            }
          >
            Continue debugging
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {showFollowUp && (
        <Panel
          title="Continue troubleshooting"
          icon={Send}
        >
          <form onSubmit={submitFollowUp}>
            <label>
              What happened after trying the solution?
              <textarea
                value={question}
                maxLength={5000}
                placeholder="Example: I checked DATABASE_URL, but the same error still occurs..."
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
              />
            </label>

            <button
              className="primary-button"
              disabled={
                busy || question.trim().length < 3
              }
            >
              <Send size={16} />
              Analyze follow-up
            </button>
          </form>
        </Panel>
      )}

      {error && (
        <div className="error-banner">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <details
        className="technical-details"
        ref={evidenceRef}
      >
        <summary>
          <Database size={20} />

          <div>
            <strong>Evidence & technical details</strong>
            <small>
              {report.evidence_count || 0} retrieved chunks
              {" · "}
              {report.cited_count || 0} cited
            </small>
          </div>

          <ChevronDown size={18} />
        </summary>

        <div className="technical-content">
          <h4>Supporting documentation</h4>

          <div className="evidence-list">
            {(report.evidence || []).map((item) => (
              <EvidenceCard
                key={item.id}
                item={item}
              />
            ))}
          </div>

          <details className="raw-report">
            <summary>
              View complete technical report
            </summary>

            <Markdown keywords={keywords}>
              {report.full_report}
            </Markdown>
          </details>
        </div>
      </details>

    </div>
  );
}


function HistoryPage({ onOpen }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.history()
      .then((data) => active && setItems(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  async function remove(id) {
    if (!window.confirm("Delete this investigation?")) {
      return;
    }

    try {
      await api.remove(id);

      setItems((previous) =>
        previous.filter((item) => item.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = items.filter((item) =>
    `${item.error_log} ${item.technology} ${item.status}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <>
      <PageHeading
        label="WORKSPACE"
        title="Investigation history"
        description="Find previous reports and track resolved issues."
      />

      <Panel title="Saved investigations" icon={History}>
        <div className="search-box">
          <Search size={18} />

          <input
            placeholder="Search errors or technologies..."
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />
        </div>

        {error && (
          <div className="error-banner">{error}</div>
        )}

        {loading ? (
          <p className="muted">Loading investigations...</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <History size={34} />
            <h3>No investigations found</h3>
            <p>Your saved investigations will appear here.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Investigation</th>
                  <th>Technology</th>
                  <th>Status</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <button
                        className="history-link"
                        onClick={() => onOpen(item.id)}
                      >
                        {item.error_log.slice(0, 90)}
                      </button>

                      <small>
                        {new Date(
                          item.created_at
                        ).toLocaleString()}
                      </small>
                    </td>

                    <td>{item.technology}</td>

                    <td>
                      <Status
                        value={
                          item.resolved
                            ? "resolved"
                            : item.status
                        }
                      />
                    </td>

                    <td>{item.duration || 0}s</td>

                    <td>
                      <div className="table-actions">
                        <button
                          className="icon-button"
                          title="Open report"
                          onClick={() => onOpen(item.id)}
                        >
                          <ArrowUpRight size={18} />
                        </button>

                        <button
                          className="icon-button danger"
                          title="Delete investigation"
                          disabled={isActive(item)}
                          onClick={() => remove(item.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}


function OverviewPage({ health }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.analytics()
      .then((result) => active && setData(result))
      .catch((err) => active && setError(err.message));

    return () => {
      active = false;
    };
  }, []);

  const knowledge = [
    ["Vector database", "Qdrant"],
    ["Embedding model", "all-MiniLM-L6-v2"],
    ["Keyword retrieval", "BM25"],
    ["Search fusion", "Reciprocal Rank Fusion"],
    ["Reranking", "ms-marco-MiniLM-L-6-v2"],
    ["Web research", "Tavily"],
  ];

  const system = [
    ["API connection", health ? "Online" : "Offline"],
    ["Backend", "FastAPI"],
    ["Frontend", "React + Vite"],
    ["AI orchestration", "LangGraph"],
    ["Language model", "Google Gemini"],
    ["History storage", "SQLite"],
    ["Execution", "Single worker"],
  ];

  return (
    <>
      <PageHeading
        label="PLATFORM OVERVIEW"
        title="Overview"
        description="Investigation activity, knowledge base and system information."
      />

      {error && (
        <div className="error-banner">{error}</div>
      )}

      <div className="section-label">
        <ChartNoAxesCombined size={19} />
        Investigation analytics
      </div>

      {!data && !error && (
        <p className="muted">Loading analytics...</p>
      )}

      {data && (
        <>
          <div className="metric-grid">
            <Metric
              label="Investigations"
              value={data.total}
              icon={ScanSearch}
            />

            <Metric
              label="Completed"
              value={data.completed}
              icon={CheckCircle2}
            />

            <Metric
              label="Resolved"
              value={data.resolved}
              icon={ShieldCheck}
            />

            <Metric
              label="Average time"
              value={`${data.average_duration}s`}
              icon={Clock}
            />
          </div>

          <Panel
            title="Investigations by technology"
            icon={ChartNoAxesCombined}
          >
            {data.technologies?.length ? (
              <div className="chart-container">
                <ResponsiveContainer
                  width="100%"
                  height={270}
                >
                  <BarChart data={data.technologies}>
                    <CartesianGrid
                      vertical={false}
                      strokeDasharray="3 3"
                      stroke="#e5ebef"
                    />

                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis allowDecimals={false} />

                    <Tooltip />

                    <Bar
                      dataKey="count"
                      name="Investigations"
                      fill="#147c68"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state">
                No investigation data yet.
              </div>
            )}

            <div className="analytics-footer">
              <span>
                Evidence retrieved:
                <strong> {data.total_evidence}</strong>
              </span>

              <span>
                Web searches:
                <strong> {data.web_searches}</strong>
              </span>

              <span>
                Failed:
                <strong> {data.failed}</strong>
              </span>
            </div>
          </Panel>
        </>
      )}

      <div className="section-label">
        <Database size={19} />
        Knowledge base
      </div>

      <div className="metric-grid three">
        <Metric
          label="Indexed documents"
          value="19"
          icon={FileText}
        />

        <Metric
          label="Document chunks"
          value="2,330"
          icon={Layers}
        />

        <Metric
          label="Embedding dimensions"
          value="384"
          icon={Cpu}
        />
      </div>

      <details className="simple-details overview-details">
        <summary>
          <Database size={18} />
          <span>Retrieval configuration</span>
          <ChevronDown size={16} />
        </summary>

        <div className="details-content">
          {knowledge.map(([label, value]) => (
            <div className="system-row" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </details>

      <details className="simple-details overview-details">
        <summary>
          <Settings size={18} />
          <span>System information</span>
          <ChevronDown size={16} />
        </summary>

        <div className="details-content">
          {system.map(([label, value]) => (
            <div className="system-row" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </details>

      <p className="muted small-text">
        Knowledge base figures are from the original indexing
        phase. Analytics measure application usage,
        not diagnostic accuracy.
      </p>
    </>
  );
}


export default function App() {
  const [page, setPage] = useState("investigate");
  const [health, setHealth] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [errorLog, setErrorLog] = useState("");
  const [technology, setTechnology] = useState("Auto Detect");
  const [os, setOs] = useState("Windows 11");
  const [version, setVersion] = useState("");
  const [environment, setEnvironment] = useState("");
  const [fileName, setFileName] = useState("");
  const [contextOpen, setContextOpen] = useState(false);

  const [job, setJob] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fileInput = useRef(null);
  const logInput = useRef(null);

  useEffect(() => {
    let active = true;

    async function checkHealth() {
      try {
        await api.health();

        if (active) setHealth(true);
      } catch {
        if (active) setHealth(false);
      }
    }

    checkHealth();

    const timer = setInterval(checkHealth, 10000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!jobId) return;

    let cancelled = false;
    let timer;

    async function poll() {
      try {
        const result =
          await api.getInvestigation(jobId);

        if (cancelled) return;

        setJob(result);
        setError("");

        if (isActive(result)) {
          timer = setTimeout(poll, 1000);
        }
      } catch (err) {
        if (cancelled) return;

        setError(err.message);

        timer = setTimeout(poll, 3000);
      }
    }

    poll();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [jobId]);

  useEffect(() => {
    if (
      job?.status === "completed" &&
      page === "investigate"
    ) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [job?.status, job?.id, page]);

  function loadExample(example) {
    setErrorLog(example.error);
    setTechnology(example.technology);
    setVersion(example.version);
    setEnvironment(example.environment);
    setFileName("");
    setContextOpen(true);
    setError("");
  }

  async function startInvestigation(event) {
    event.preventDefault();

    if (errorLog.trim().length < 3) {
      setError("Paste an error message to continue.");
      logInput.current?.focus();
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const result = await api.investigate({
        error_log: errorLog,
        technology,
        environment: [
          `Operating system: ${os}`,
          version && `Software version: ${version}`,
          environment,
        ].filter(Boolean).join("\n"),
      });

      setJob({
        id: result.id,
        status: "queued",
        progress: {},
      });

      setJobId(result.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      if (!/\.(txt|log|json|md|csv)$/i.test(file.name)) {
        throw new Error("Choose a supported text file.");
      }

      if (file.size > 1024 * 1024) {
        throw new Error("Choose a file smaller than 1 MB.");
      }

      const text = await file.text();

      if (text.length > 30000) {
        throw new Error(
          "The file exceeds 30,000 characters. Trim the log first."
        );
      }

      setErrorLog(text);
      setFileName(file.name);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      event.target.value = "";
    }
  }

  async function openInvestigation(id) {
    try {
      const result =
        await api.getInvestigation(id);

      setJob(result);
      setJobId(id);
      setErrorLog(result.error_log || "");
      setTechnology(result.technology || "Auto Detect");
      setEnvironment(
        (result.environment || "").slice(0, 2500)
      );
      setPage("investigate");
      setError("");

      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err.message);
    }
  }

  async function followUp(id, question) {
    const result = await api.followUp(id, question);

    setJob({
      id: result.id,
      status: "queued",
      progress: {},
    });

    setJobId(result.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function newInvestigation() {
    setJob(null);
    setJobId(null);
    setErrorLog("");
    setTechnology("Auto Detect");
    setVersion("");
    setEnvironment("");
    setFileName("");
    setContextOpen(false);
    setError("");
    setPage("investigate");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function navigate(next) {
    setPage(next);
    setSidebarOpen(false);
    setError("");

    window.scrollTo({ top: 0 });
  }

  const running = isActive(job) || submitting;

  return (
    <div className="app-shell">

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${sidebarOpen ? "open" : ""}`}
      >
        <div className="brand">
          <div className="brand-icon">
            <ScanSearch size={25} />
          </div>

          <div>
            <strong>RootCause<span> AI</span></strong>
            <small>Developer intelligence</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {NAVIGATION.map(([key, name, Icon]) => (
            <button
              key={key}
              className={`nav-item ${
                page === key ? "active" : ""
              }`}
              onClick={() => navigate(key)}
            >
              <Icon size={19} />
              <span>{name}</span>

              {page === key && (
                <ChevronRight size={15} />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span
              className={
                health ? "online-dot" : "offline-dot"
              }
            />

            {health
              ? "API connected"
              : "API disconnected"}
          </div>

          <div className="sidebar-version">
            RootCause AI · v1.0
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <span>Workspace</span>
            <ChevronRight size={14} />

            <strong>
              {NAVIGATION.find(
                ([key]) => key === page
              )?.[1]}
            </strong>
          </div>

          <div className="topbar-right">
            <span className="connection-label">
              <span
                className={
                  health ? "online-dot" : "offline-dot"
                }
              />

              {health ? "Connected" : "Offline"}
            </span>

            <div className="avatar">RC</div>
          </div>
        </header>

        <div className="workspace">

          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>

              <button
                className="icon-button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {page === "investigate" && (
            job?.status === "completed" ? (
              <InvestigationReport
                key={job.id}
                job={job}
                onNew={newInvestigation}
                onUpdate={async () =>
                  setJob(
                    await api.getInvestigation(job.id)
                  )
                }
                onFollowUp={followUp}
              />
            ) : (
              <div className="investigation-home">

                <div className="hero">
                  <div className="hero-label">
                    <Sparkles size={15} />
                    AI-POWERED TROUBLESHOOTING
                  </div>

                  <h1>
                    Find the cause.
                    <br />
                    <span>Fix the issue.</span>
                  </h1>

                  <p>
                    Paste a software error and get possible
                    causes, actionable solutions and supporting
                    documentation.
                  </p>
                </div>

                <section className="panel input-panel">
                  <form onSubmit={startInvestigation}>

                    <div className="step-heading">
                      <span className="step-number">01</span>

                      <div>
                        <h3>Describe the issue</h3>

                        <p>
                          Copy the error from your terminal,
                          application or development console.
                        </p>
                      </div>
                    </div>

                    <label className="log-label">
                      Error message or stack trace

                      <textarea
                        ref={logInput}
                        className="log-input"
                        value={errorLog}
                        disabled={running}
                        maxLength={30000}
                        placeholder={
                          "Paste your error here...\n\n" +
                          "Example:\n" +
                          "ModuleNotFoundError: No module named 'pandas'"
                        }
                        onChange={(event) =>
                          setErrorLog(event.target.value)
                        }
                      />
                    </label>

                    <div className="input-tools">
                      <input
                        type="file"
                        ref={fileInput}
                        accept=".txt,.log,.json,.md,.csv"
                        onChange={uploadFile}
                        hidden
                      />

                      <button
                        type="button"
                        className="text-button"
                        disabled={running}
                        onClick={() =>
                          fileInput.current?.click()
                        }
                      >
                        <Paperclip size={16} />
                        {fileName || "Attach log file"}
                      </button>

                      <span>
                        {errorLog.length.toLocaleString()}
                        /30,000
                      </span>
                    </div>

                    <div className="examples">
                      <span>Try an example:</span>

                      {EXAMPLES.map((example) => (
                        <button
                          type="button"
                          className="example-chip"
                          key={example.label}
                          disabled={running}
                          onClick={() => loadExample(example)}
                        >
                          {example.label}
                          <ArrowUpRight size={12} />
                        </button>
                      ))}
                    </div>

                    <div className="form-divider" />

                    <button
                      type="button"
                      className="context-toggle"
                      aria-expanded={contextOpen}
                      onClick={() =>
                        setContextOpen(!contextOpen)
                      }
                    >
                      <span className="step-number">02</span>

                      <div>
                        <strong>Add technical context</strong>
                        <small>
                          Optional — helps improve the diagnosis
                        </small>
                      </div>

                      <ChevronDown
                        size={18}
                        className={
                          contextOpen ? "rotated" : ""
                        }
                      />
                    </button>

                    {contextOpen && (
                      <div className="context-fields">

                        <div className="form-grid">
                          <label>
                            Technology

                            <select
                              value={technology}
                              disabled={running}
                              onChange={(event) =>
                                setTechnology(event.target.value)
                              }
                            >
                              {TECHNOLOGIES.map((item) => (
                                <option key={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label>
                            Operating system

                            <select
                              value={os}
                              disabled={running}
                              onChange={(event) =>
                                setOs(event.target.value)
                              }
                            >
                              {OPERATING_SYSTEMS.map((item) => (
                                <option key={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <label>
                          Software version

                          <input
                            value={version}
                            disabled={running}
                            maxLength={200}
                            placeholder="e.g. Python 3.11, Prisma 7"
                            onChange={(event) =>
                              setVersion(event.target.value)
                            }
                          />
                        </label>

                        <label>
                          Additional details

                          <textarea
                            value={environment}
                            disabled={running}
                            maxLength={2500}
                            placeholder="Database, recent changes, or what you were trying to do..."
                            onChange={(event) =>
                              setEnvironment(event.target.value)
                            }
                          />
                        </label>
                      </div>
                    )}

                    <div className="form-divider" />

                    <button
                      className="primary-button analyze-button"
                      disabled={
                        running ||
                        !health ||
                        errorLog.trim().length < 3
                      }
                    >
                      {running ? (
                        <LoaderCircle
                          size={20}
                          className="spin"
                        />
                      ) : (
                        <ScanSearch size={20} />
                      )}

                      {running
                        ? "Analyzing your issue..."
                        : "Analyze issue"}

                      {!running && (
                        <ArrowRight size={19} />
                      )}
                    </button>

                    {!health && (
                      <p className="connection-warning">
                        Backend offline. Start the FastAPI server
                        to continue.
                      </p>
                    )}
                  </form>

                  <div className="privacy-note">
                    <ShieldCheck size={15} />
                    Credential masking enabled. Avoid submitting
                    confidential data.
                  </div>
                </section>

                {(running || job?.status === "failed") && (
                  <AgentActivity job={job} />
                )}

                {job?.status === "failed" && (
                  <div className="error-banner">
                    <AlertCircle size={18} />
                    {job.error_message ||
                      "Investigation failed. Try again."}
                  </div>
                )}

                {!running && !job && (
                  <div className="feature-strip">
                    <span>
                      <Database size={16} />
                      Evidence-grounded
                    </span>

                    <span>
                      <Cpu size={16} />
                      Agentic AI
                    </span>

                    <span>
                      <Code2 size={16} />
                      Actionable solutions
                    </span>
                  </div>
                )}
              </div>
            )
          )}

          {page === "history" && (
            <HistoryPage onOpen={openInvestigation} />
          )}

          {page === "overview" && (
            <OverviewPage health={health} />
          )}

          <footer>
            RootCause AI · Intelligent software troubleshooting
          </footer>
        </div>
      </main>
    </div>
  );
}
