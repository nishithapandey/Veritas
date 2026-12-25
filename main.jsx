import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Library,
  Layers,
  Settings,
  ScanLine,
  ClipboardCheck,
  ShieldCheck,
  History,
  LogOut,
  ArrowRight,
  Plus,
  Menu,
  X,
  UploadCloud,
  FileAudio,
  Image as Picture,
  Film,
  Search,
  Download,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Ban,
  Clock,
  UserRound,
} from "lucide-react";
import { Logo, Landing, dimensions } from "./Landing";
import Lens from "./Lens";
import "@fontsource-variable/inter";
import "./style.css";
const path = location.pathname,
  base = (import.meta.env.VITE_API_BASE_URL || "") + "/api/v1";
const go = (url) => location.assign(url);
const pretty = (x) => JSON.stringify(x, null, 2);
const date = (x) => new Date(x).toLocaleString();
const roleNames = [
  "contributor",
  "reviewer",
  "admin",
  "auditor",
  "participant",
];
let me;
const has = (r) => me.roles.includes(r);
async function api(url, body, signal) {
  const form = body instanceof FormData;
  const res = await fetch(base + url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + sessionStorage.token,
      ...(form ? {} : { "Content-Type": "application/json" }),
    },
    body: form ? body : JSON.stringify(body),
    signal,
  });
  if (res.status === 401 && url != "/login") {
    sessionStorage.clear();
    if (path != "/") go("/login?expired");
    throw Error("Session expired");
  }
  if (!res.ok) {
    const msg = (await res.json().catch(() => ({}))).detail;
    throw Error(
      typeof msg == "string"
        ? msg
        : "Request failed. Check the supplied fields.",
    );
  }
  return res.headers.get("Content-Type")?.includes("application/json")
    ? res.json()
    : res.blob();
}
async function all(url) {
  let rows = [],
    part;
  do {
    part = await api(url + "?offset=" + rows.length);
    rows.push(...part);
  } while (part.length === 200);
  return rows;
}
function useData(url, list = false, poll = false) {
  const [data, set] = useState(),
    [err, error] = useState("");
  useEffect(() => {
    let alive = true,
      t;
    async function load() {
      try {
        const v = await (list ? all(url) : api(url));
        if (alive) {
          set(v);
          error("");
          if (poll && (list ? v.some(active) : active(v)))
            t = setTimeout(load, 1800);
        }
      } catch (e) {
        if (alive) error(e.message);
      }
    }
    load();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [url]);
  return [
    data,
    err ? (
      <div role="alert">
        {err} <button onClick={() => location.reload()}>Retry</button>
      </div>
    ) : (
      <p role="status">Loading…</p>
    ),
  ];
}
const active = (r) => ["QUEUED", "PROCESSING"].includes(r.status);
function Status({ s }) {
  const Icon =
    {
      GO: CheckCircle,
      APPROVED: CheckCircle,
      BLOCK: Ban,
      BLOCKED: Ban,
      FLAG: AlertTriangle,
    }[s] || Clock;
  return (
    <span className={"badge " + s}>
      <Icon size={14} />
      {s?.replaceAll("_", " ") || "Pending"}
    </span>
  );
}
function Field({ label, name, options, value, set, type = "text", ...rest }) {
  const attrs = {
    name,
    required: true,
    ...rest,
    ...(set
      ? { value: value ?? "", onChange: (e) => set(e.target.value) }
      : {}),
  };
  return (
    <label>
      {label || name}
      {options ? (
        <select {...attrs}>
          <option value="">Select…</option>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : (
        <input type={type} {...attrs} />
      )}
    </label>
  );
}
function Login() {
  const [mode] = useData("/mode"),
    [error, set] = useState(
      location.search ? "Session expired. Sign in again." : "",
    ),
    [busy, wait] = useState(false);
  async function sign(body) {
    wait(true);
    try {
      sessionStorage.token = (await api("/login", body)).token;
      go("/dashboard");
    } catch (e) {
      set(e.message);
      wait(false);
    }
  }
  return (
    <main className="login">
      <Logo />
      <Lens />
      <article>
        <h2>Sign in</h2>
        <p>Access your review workspace.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sign(Object.fromEntries(new FormData(e.target)));
          }}
        >
          <Field name="email" type="email" autoComplete="username" />
          <Field
            name="password"
            type="password"
            autoComplete="current-password"
          />
          <button disabled={busy} className="primary">
            Sign in <ArrowRight size={17} />
          </button>
        </form>
        <p role="alert">{error}</p>
        {mode?.demo && (
          <>
            <hr />
            <h4>Local demo · Choose a role</h4>
            <div className="row">
              {roleNames.map((r) => (
                <button
                  key={r}
                  disabled={busy}
                  onClick={() =>
                    sign({
                      email: r + "@studio.test",
                      password: "Inspect-Local-42",
                    })
                  }
                >
                  {r}
                </button>
              ))}
            </div>
          </>
        )}
      </article>
    </main>
  );
}
const routes = [
  ["Dashboard", LayoutDashboard, "dashboard"],
  ["Asset library", Library, "assets"],
  ["Review queue", ClipboardCheck, "queue"],
  ["Policies", Layers, "policies", "admin"],
  ["References", ScanLine, "references", "admin"],
  ["My consent", UserRound, "consent", "participant"],
  ["Audit trail", History, "audit"],
  ["Settings", Settings, "settings"],
];
function Workspace() {
  const [open, toggle] = useState(false),
    p = path.split("/")[1],
    participant = me.roles.every((x) => x === "participant");
  const current = routes.find((r) => r[2] === p);
  const allowed = (r) =>
    r[3] ? has(r[3]) : !participant || r[2] === "settings";
  if (participant && p === "dashboard") {
    location.replace("/consent");
    return null;
  }
  return (
    <div className="app">
      <aside className={open ? "show" : ""}>
        <div className="row between">
          <Logo />
          <button
            aria-label="Close"
            className="mobile"
            onClick={() => toggle(false)}
          >
            <X />
          </button>
        </div>
        <small>{me.org} workspace</small>
        {routes.filter(allowed).map(([name, Icon, url]) => (
          <a
            key={name}
            href={"/" + url}
            className={p === url ? "selected" : ""}
          >
            <Icon size={18} />
            {name}
          </a>
        ))}
        <div className="account">
          <p>
            {me.email}
            <br />
            {me.roles.join(", ")}
          </p>
          <button
            onClick={async () => {
              await api("/logout", {});
              sessionStorage.clear();
              go("/");
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="row between">
          <button
            aria-label="Menu"
            className="mobile"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          {!participant && (
            <form action="/assets" className="search">
              <Search size={18} />
              <input
                name="search"
                placeholder="Search assets"
                aria-label="Search assets"
              />
            </form>
          )}
          {has("contributor") && path != "/reviews/new" && (
            <a href="/reviews/new" className="btn primary">
              <Plus size={17} />
              New review
            </a>
          )}
        </header>
        <main>
          <div className="kicker">
            <span />
            {me.org} · {me.roles.join(" / ")}
          </div>
          <h2>
            {current?.[0] ||
              (path.endsWith("/new") ? "New review" : "Assessment")}
          </h2>
          {current && !allowed(current) ? (
            <p>Access restricted.</p>
          ) : p === "reviews" ? (
            path.endsWith("/new") ? (
              <Submit />
            ) : (
              <Case />
            )
          ) : p === "audit" ? (
            <Audit />
          ) : p === "settings" || p === "policies" ? (
            <Admin policy={p === "policies"} />
          ) : ["references", "consent"].includes(p) ? (
            <Registry face={p === "consent"} />
          ) : (
            <LibraryPage page={p} />
          )}
        </main>
      </div>
    </div>
  );
}
function LibraryPage({ page }) {
  const [rows, loading] = useData("/reviews", true, true),
    [filters, set] = useState({
      search: new URLSearchParams(location.search).get("search") || "",
    }),
    [n, next] = useState(0);
  if (!rows) return loading;
  const dash = page === "dashboard",
    queue = page === "queue";
  const fields = {
    Type: (r) => r.data.media.type,
    Recommendation: (r) => r.data.effective?.recommendation,
    Decision: (r) => r.data.decision,
    Region: (r) => r.data.context.region,
    Policy: (r) =>
      String(r.data.history?.[0]?.policy || r.data.policyVersion || ""),
  };
  const data = rows.filter(
    (r) =>
      !((dash || queue) && r.data.superseded) &&
      (!queue ||
        (r.data.decision === "PENDING_REVIEW" && r.status != "CANCELED")) &&
      Object.entries(filters).every(
        ([k, v]) =>
          !v ||
          (k === "search"
            ? (r.id + r.asset + r.data.context.title)
                .toLowerCase()
                .includes(v.toLowerCase())
            : k === "Date"
              ? r.created.startsWith(v)
              : k === "Order" || fields[k](r) === v),
      ),
  );
  if (queue)
    data.sort(
      (a, b) => (b.data.effective?.risk ?? -1) - (a.data.effective?.risk ?? -1),
    );
  if (filters.Order === "Oldest") data.reverse();
  const count = (s) =>
    data.filter(
      (r) =>
        (s !== "APPROVED" || r.current) &&
        [r.data.decision, r.data.effective?.recommendation].includes(s),
    ).length;
  function filter(k, options, type) {
    return (
      <Field
        key={k}
        name={k}
        type={type}
        options={options}
        value={filters[k]}
        required={false}
        set={(v) => {
          set({ ...filters, [k]: v });
          next(0);
        }}
      />
    );
  }
  return (
    <>
      {dash ? (
        <>
          <div className="grid stats">
            {[
              ["Total assets", data.length],
              ["Pending review", count("PENDING_REVIEW")],
              ["Approved", count("APPROVED")],
              ["Blocked", count("BLOCKED")],
            ].map(([k, v]) => (
              <article key={k}>
                {k}
                <strong>{v}</strong>
              </article>
            ))}
          </div>
          <article>
            <h3>Recommendations · current versions</h3>
            <div className="grid">
              {["GO", "FLAG", "BLOCK"].map((s) => (
                <div key={s}>
                  <div className="row between">
                    <Status s={s} />
                    {count(s)}
                  </div>
                  <progress
                    max={data.length || 1}
                    value={count(s)}
                    aria-label={s}
                  />
                </div>
              ))}
            </div>
            <div className="grid">
              {dimensions.map((k) => (
                <p key={k}>
                  {k} ·{" "}
                  {
                    data.filter(
                      (r) => r.data.effective?.dimensions[k].risk >= 30,
                    ).length
                  }{" "}
                  medium or high
                </p>
              ))}
            </div>
            <p>
              All dates · {data.filter((r) => !r.current).length} stale ·{" "}
              {data.filter(active).length} processing ·{" "}
              {data.filter((r) => !r.data.proof).length} without attached proof
            </p>
          </article>
          <h3>Recent assets</h3>
        </>
      ) : (
        <article className="filters">
          {filter("search")}
          {Object.entries(fields).map(([k, f]) =>
            filter(k, [...new Set(rows.map(f).filter(Boolean))]),
          )}
          {filter("Date", null, "date")}
          {!queue && filter("Order", ["Newest", "Oldest"])}
        </article>
      )}
      <article className="list">
        {data.slice(n, n + (dash ? 5 : 12)).map((r) => {
          const d = r.data,
            Icon = { audio: FileAudio, image: Picture, video: Film }[
              d.media.type
            ];
          return (
            <a key={r.id} href={"/reviews/" + r.id}>
              <Icon />
              <div>
                <b>
                  {d.context.title} · v{r.version}
                </b>
                <p>
                  {date(r.created)} · {d.context.region}{" "}
                  {r.current ? "" : "· Historical or stale"}
                </p>
                {queue && <p>{d.effective?.reasons.join(" · ")}</p>}
              </div>
              <Status s={d.effective?.recommendation || r.status} />
              <Status s={d.superseded ? "SUPERSEDED" : d.decision} />
              <ArrowRight size={16} />
            </a>
          );
        })}
        {!data.length && (
          <p>
            No matching reviews.{" "}
            {has("contributor") && <a href="/reviews/new">Start a review →</a>}
          </p>
        )}
      </article>
      {dash ? (
        <>
          <h3>Latest activity</h3>
          <Audit recent />
        </>
      ) : (
        <div className="row">
          <button disabled={!n} onClick={() => next(n - 12)}>
            Previous
          </button>
          {data.length} reviews
          <button disabled={n + 12 >= data.length} onClick={() => next(n + 12)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
function Audit({ recent }) {
  const [rows, loading] = useData("/audit", true),
    [q, set] = useState("");
  if (!rows) return loading;
  return (
    <article>
      {!recent && (
        <Field
          name="Filter events by action, person, date or ID"
          value={q}
          set={set}
        />
      )}{" "}
      {rows
        .filter((x) => pretty(x).toLowerCase().includes(q.toLowerCase()))
        .slice(0, recent ? 4 : undefined)
        .map((x) => (
          <details key={x.id}>
            <summary>
              {x.action} · {x.actor} · {date(x.at)}
            </summary>
            <pre>{pretty(x)}</pre>
          </details>
        ))}
    </article>
  );
}
function Preview({ file, type, evidence }) {
  const [url, set] = useState(""),
    [zoom, toggle] = useState(false);
  useEffect(() => {
    if (file) {
      let src = URL.createObjectURL(file);
      set(src);
      return () => URL.revokeObjectURL(src);
    }
  }, [file]);
  useEffect(() => {
    if (!evidence) return;
    const media = document.querySelector(".preview video");
    if (media) {
      media.pause();
      media.currentTime = evidence.time;
    }
    document.querySelector(".preview")?.scrollIntoView({ block: "center" });
  }, [evidence]);
  if (!file || !url) return null;
  const box = evidence?.box;
  const overlay = box && (
    <span
      aria-label="Potential reference match"
      style={{
        position: "absolute",
        pointerEvents: "none",
        border: "2px solid #f2bc62",
        left: 100 * box[0] + "%",
        top: 100 * box[1] + "%",
        width: 100 * box[2] + "%",
        height: 100 * box[3] + "%",
      }}
    />
  );
  return (
    <div className="preview">
      {type === "image" ? (
        <button
          type="button"
          aria-label="Zoom image"
          onClick={() => toggle(!zoom)}
        >
          <span
            style={{
              display: "block",
              position: "relative",
              width: zoom ? "200%" : "100%",
            }}
          >
            <img
              alt="Submitted media"
              style={{ maxHeight: "none", display: "block" }}
              src={url}
            />
            {overlay}
          </span>
        </button>
      ) : type === "video" ? (
        <div style={{ position: "relative" }}>
          <video
            controls
            style={{ display: "block", maxHeight: "none" }}
            onPlay={(e) => {
              if (e.currentTarget.nextSibling)
                e.currentTarget.nextSibling.hidden = true;
            }}
            src={url}
          />
          {overlay}
        </div>
      ) : (
        <audio controls src={url} />
      )}
    </div>
  );
}
const opts = {
  ai: ["Yes", "No", "Unknown"],
  license: ["Owned", "Licensed", "Unknown", "Denied"],
  voice: ["No speech", "Authorized", "Unknown", "Denied"],
};
const labels = {
  title: "Asset title",
  source: "Source / creator",
  ai: "AI used?",
  brand: "Brand",
  campaign: "Campaign",
  region: "Region",
  channel: "Channel",
  audience: "Audience",
  purpose: "Intended use",
  license: "License",
  owner: "Rights owner",
  restrictions: "Restrictions or unknown",
  voice: "Voice permission",
  publication: "Publication date (optional)",
};
function Submit() {
  const previous = new URLSearchParams(location.search).get("previous") || "";
  const [step, move] = useState(0),
    [file, pick] = useState(),
    [doc, attach] = useState(),
    [ctx, set] = useState(() =>
      JSON.parse(
        sessionStorage.getItem("draft:" + me.email + previous) || "{}",
      ),
    ),
    [err, error] = useState(""),
    [busy, wait] = useState(false);
  const key = useRef(crypto.randomUUID()),
    ctrl = useRef();
  useEffect(() => {
    if (previous && !sessionStorage.getItem("draft:" + me.email + previous))
      api("/reviews/" + previous)
        .then((r) => set(r.data.context))
        .catch((e) => error(e.message));
  }, []);
  if (!has("contributor")) return <p>Contributor access required.</p>;
  const type = file?.type.split("/")[0];
  function saveDraft() {
    sessionStorage.setItem("draft:" + me.email + previous, JSON.stringify(ctx));
    alert(
      "Context saved in this tab until sign-out. Choose your files again when resuming.",
    );
  }
  function choose(f) {
    if (!f) return;
    const t = f.type.split("/")[0];
    if (
      !/\.(jpg|jpeg|webp|png|wav|mp3|mp4|webm)$/i.test(f.name) ||
      !me.limits[t] ||
      f.size > me.limits[t] * 1048576
    ) {
      pick(null);
      error("Unsupported format or file exceeds limit.");
      return;
    }
    pick(f);
    error("");
    set({ ...ctx, title: ctx.title || f.name });
  }
  async function send() {
    if (step < 2) {
      move(step + 1);
      return;
    }
    const body = new FormData();
    body.append("key", key.current);
    body.append("media", file);
    body.append(
      "context",
      JSON.stringify({ ...ctx, publication: ctx.publication || null }),
    );
    body.append("previous", previous);
    if (doc) body.append("proof", doc);
    ctrl.current = new AbortController();
    wait(true);
    error("");
    try {
      if (me.direct) {
        const ticket = await api(
          "/assets/uploads",
          { filename: file.name, size: file.size },
          ctrl.current.signal,
        );
        const uploaded = await fetch(ticket.url, {
          method: "PUT",
          headers: {
            "Content-Type": "application/octet-stream",
            "x-upsert": "false",
          },
          body: file,
          signal: ctrl.current.signal,
        });
        if (!uploaded.ok)
          throw Error("Private upload failed. Check storage limits or retry.");
        body.delete("media");
        body.append("ticket_id", ticket.key);
      }
      const created = await api("/reviews", body, ctrl.current.signal);
      sessionStorage.removeItem("draft:" + me.email + previous);
      go("/reviews/" + created.id);
    } catch (e) {
      error(
        e.name === "AbortError"
          ? "Transfer interrupted. Check the library before retrying."
          : e.message,
      );
      wait(false);
    }
  }
  return (
    <article>
      <div className="row tabs">
        {["1 · File", "2 · Context & rights", "3 · Confirm"].map((s, i) => (
          <b className={step === i ? "selected" : ""} key={s}>
            {s}
          </b>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        {!step ? (
          <>
            <label
              className="drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                choose(e.dataTransfer.files[0]);
              }}
            >
              <UploadCloud size={34} />
              Drop media or choose a file
              <input
                type="file"
                accept=".jpg,.jpeg,.webp,.png,.mp4,.webm,.mp3,.wav"
                onChange={(e) => choose(e.target.files[0])}
              />
              <p>
                JPEG, PNG, WebP · {me.limits.image} MB
                <br /> MP4, WebM · {me.limits.video} MB / 60s
                <br /> WAV, MP3 · {me.limits.audio} MB / 120s
              </p>
            </label>
            <Preview file={file} type={type} />
          </>
        ) : step === 1 ? (
          <div className="fields">
            {Object.entries(labels).map(([k, l]) => (
              <Field
                key={k}
                label={l}
                name={k}
                type={k === "publication" ? "date" : "text"}
                required={k !== "publication"}
                options={opts[k]}
                value={ctx[k]}
                set={(v) => set({ ...ctx, [k]: v })}
              />
            ))}
            <Field
              label={"Rights proof · PDF or image ≤5 MB " + (doc?.name || "")}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              required={false}
              onChange={(e) => attach(e.target.files[0])}
            />
          </div>
        ) : (
          <>
            <h3>
              {file.name} · {type}
            </h3>
            <p>
              {me.email} · Policy v{me.policy} · Proof{" "}
              {doc?.name || "not supplied"}
            </p>
            <Context data={ctx} />
            <label>
              <input type="checkbox" required /> I’m authorized to submit this
              media for private review.
            </label>
          </>
        )}
        <div role="alert">{err}</div>
        <div className="row">
          {step > 0 && !busy && (
            <button type="button" onClick={saveDraft}>
              Save draft
            </button>
          )}
          {step > 0 && !busy && (
            <button type="button" onClick={() => move(step - 1)}>
              Back
            </button>
          )}
          <button disabled={!file || busy} className="primary">
            {busy
              ? "Uploading & validating…"
              : step === 2
                ? "Submit for analysis"
                : "Continue"}{" "}
            <ArrowRight size={16} />
          </button>
          {busy && (
            <button type="button" onClick={() => ctrl.current.abort()}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </article>
  );
}
function Context({ data }) {
  return (
    <dl>
      {Object.entries(data).map(([k, v]) => (
        <React.Fragment key={k}>
          <dt>{labels[k] || k}</dt>
          <dd>{String(v ?? "Not supplied")}</dd>
        </React.Fragment>
      ))}
    </dl>
  );
}
function download(blob, name) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function Case() {
  const url = "/reviews/" + path.split("/")[2],
    [r, loading] = useData(url, false, true),
    [file, set] = useState(),
    [err, error] = useState(""),
    [tab, select] = useState("Overview"),
    [evidence, focusEvidence] = useState(null),
    [busy, wait] = useState(false);
  useEffect(() => {
    if (r && !file && !r.data.deleted)
      api(url + "/file/media")
        .then(set)
        .catch((e) => error(e.message));
  }, [r?.id]);
  if (!r) return loading;
  const d = r.data,
    review =
      has("reviewer") &&
      !active(r) &&
      r.status !== "CANCELED" &&
      !d.superseded &&
      d.decision === "PENDING_REVIEW",
    own = me.email === r.owner_email;
  async function act(action, finding = "") {
    const reason = prompt(
      action + " · Give a reason and cite relevant evidence",
    );
    if (
      !reason?.trim() ||
      !confirm(action + " for " + d.context.title + " v" + r.version + "?")
    )
      return;
    wait(true);
    try {
      await api(url + "/actions", {
        action,
        reason,
        revision: r.revision,
        finding,
        confirm: true,
      });
      location.reload();
    } catch (e) {
      alert(e.message);
      wait(false);
    }
  }
  function action(k, id = "", disabled = false) {
    return (
      <button key={k} disabled={busy || disabled} onClick={() => act(k, id)}>
        {k.replaceAll("_", " ")}
      </button>
    );
  }
  async function report(print) {
    try {
      const data = await api(url + "/report");
      if (print && (data.revision !== r.revision || data.current !== r.current))
        throw Error("Assessment changed. Refresh before printing.");
      if (print) window.print();
      else
        download(
          new Blob([pretty(data)], { type: "application/json" }),
          "review-" + r.id + ".json",
        );
    } catch (e) {
      error(e.message);
    }
  }
  return (
    <>
      <h3>
        {d.context.title} · v{r.version}
      </h3>
      <div className="row">
        <Status s={r.status} />
        <span>Automated</span>
        <Status s={d.original?.recommendation} />
        <span>Effective</span>
        <Status s={d.effective?.recommendation} />
        <span>Decision</span>
        <Status s={d.decision} />
      </div>
      {!r.current && (
        <p role="alert">
          Historical or stale assessment · A new version is required for
          deployment.
        </p>
      )}
      <p role="alert">{err}</p>
      <div className="split">
        <div>
          <article>
            {d.deleted ? (
              <p>Media deleted {date(d.deleted)}</p>
            ) : (
              <Preview file={file} type={d.media.type} evidence={evidence} />
            )}
            <p>
              {d.media.filename} · {date(r.created)}
              <br />
              {r.owner_email} · Policy v{d.policy.version}
            </p>
            <small>SHA-256</small>
            <pre>{d.media.sha256}</pre>
            <details>
              <summary>Context & rights</summary>
              <Context data={d.context} />
              <p>Proof · {d.proof?.filename || "Not supplied"}</p>
              {d.proof && !d.deleted && (
                <button
                  onClick={async () =>
                    download(await api(url + "/file/proof"), d.proof.filename)
                  }
                >
                  Download proof
                </button>
              )}
            </details>
            <details>
              <summary>Version details</summary>
              <pre>
                {pretty({
                  ...r,
                  data: undefined,
                  queued: d.queued,
                  started: d.started,
                  finished: d.finished,
                  policy: d.policy,
                })}
              </pre>
            </details>
            <div className="row">
              <button onClick={() => report(false)}>
                <Download size={15} /> JSON
              </button>
              <button onClick={() => report(true)}>Print / PDF</button>
            </div>
          </article>
          <article>
            <h3>Review history</h3>
            <div className="row">
              {r.versions?.map((v) => (
                <a
                  key={v.id}
                  className={"btn " + (v.id === r.id ? "selected" : "")}
                  href={"/reviews/" + v.id}
                >
                  v{v.version}
                </a>
              ))}
            </div>
            {!d.history.length && <p>No reviewer actions yet.</p>}
            {d.history.map((item, i) => (
              <details key={i}>
                <summary>
                  {item.action} {item.finding} · {item.actor}
                  <p>{item.reason}</p>
                </summary>
                <pre>{pretty(item)}</pre>
              </details>
            ))}
            <div className="row">
              {active(r) && own && action("Cancel")}
              {own && has("contributor") && !d.superseded && !active(r) && (
                <a href={"/reviews/new?previous=" + r.id} className="btn">
                  Submit revision / retry
                </a>
              )}
              {d.superseded && (
                <a href={"/reviews/" + d.superseded}>Open newer version →</a>
              )}
              {has("admin") && !active(r) && !d.deleted && action("Delete")}
            </div>
          </article>
        </div>
        <article>
          {!d.effective ? (
            <p role="status">
              {active(r)
                ? "Analysis " +
                  r.status.toLowerCase() +
                  " · Attempt " +
                  r.attempt
                : "No assessment · " + (d.failure || r.status)}
            </p>
          ) : (
            <>
              <div className="row between">
                <h3>Risk · {d.effective.risk ?? "Unknown"} / 100</h3>
                <span>Original · {d.original.risk ?? "Unknown"}</span>
              </div>
              <p>
                {d.effective.reasons.join(" · ") ||
                  "No unresolved mandatory gates."}
              </p>
              <div className="row tabs">
                {["Overview", ...dimensions].map((s) => (
                  <button
                    key={s}
                    className={tab === s ? "selected" : ""}
                    onClick={() => select(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {dimensions
                .filter((k) => tab === "Overview" || tab === k)
                .map((k) => {
                  const dim = d.effective.dimensions[k];
                  return (
                    <section key={k}>
                      <h3>
                        {k} · {dim.risk ?? "Unknown"}
                      </h3>
                      <p>
                        Coverage {dim.coverage} · Required {dim.required} ·
                        Confidence {dim.confidence}
                      </p>
                      {d.findings.map((x, i) =>
                        x.dimension !== k ? null : (
                          <details key={x.id}>
                            <summary>
                              {x.label}{" "}
                              <span className="muted">
                                {" "}
                                · {x.state} {x.hard ? "· Hard gate" : ""}
                              </span>
                            </summary>
                            <p>
                              {x.id} · {x.severity} · Risk {x.risk ?? "unknown"}{" "}
                              · Confidence {x.confidence ?? "unknown"} ·{" "}
                              {x.required ? "Required" : "Optional"}
                            </p>
                            <pre>{pretty(x.evidence)}</pre>
                            {x.evidence?.samples?.map(
                              (s, j) =>
                                (d.media.type === "video" || s.box) && (
                                  <button
                                    key={j}
                                    onClick={() => {
                                      focusEvidence({ ...s });
                                    }}
                                  >
                                    {d.media.type === "video"
                                      ? s.time.toFixed(2) + "s"
                                      : "Show match"}
                                  </button>
                                ),
                            )}
                            <p>{x.remediation}</p>
                            <p>
                              Original · {d.originalRows[i].state} ·{" "}
                              {d.originalRows[i].risk ?? "Unknown"}
                            </p>
                            {review &&
                              !x.hard &&
                              !["UNAVAILABLE", "NOT_APPLICABLE"].includes(
                                x.state,
                              ) &&
                              !(
                                x.required &&
                                ((x.risk == null && x.action !== "flag") ||
                                  (x.evidence?.field === "proof" &&
                                    x.action === "flag"))
                              ) && (
                                <div className="row">
                                  {["Confirm", "Dispute", "Resolve"].map((a) =>
                                    action(a, x.id),
                                  )}
                                </div>
                              )}
                          </details>
                        ),
                      )}
                    </section>
                  );
                })}
              <details>
                <summary>How risk is calculated</summary>
                <p>
                  Highest conclusive finding per dimension. Weighted total
                  rounded half up · 35% provenance, 40% rights, 25% deployment.
                  FLAG at 30, BLOCK at 70. Hard gates take priority. Missing
                  required checks prevent approval.
                </p>
                <pre>{pretty(d.original)}</pre>
              </details>
              <p>
                Sampled evidence and uncalibrated signals cannot certify
                authenticity, ownership or compliance. GO requires human
                approval.
              </p>
            </>
          )}
          {review && (
            <div className="row">
              {action("Comment")}
              {action("CHANGES_REQUESTED")}
              {action("BLOCKED")}
              {action(
                "APPROVED",
                "",
                own ||
                  !r.current ||
                  r.status !== "COMPLETE" ||
                  d.effective?.recommendation !== "GO",
              )}
            </div>
          )}
        </article>
      </div>
      <section className="print">
        <h2>Veritas · Assessment report</h2>
        <h3>
          {d.context.title} · v{r.version}
        </h3>
        <p>
          {r.id} · {date(r.created)} · {r.owner_email}
        </p>
        <p>
          Automated {d.original?.recommendation} · Effective{" "}
          {d.effective?.recommendation} · {d.decision} ·{" "}
          {r.current ? "Current" : "Historical or stale"}
        </p>
        <Context data={d.context} />
        <pre>{pretty(d.media)}</pre>
        <h3>Assessment · policy v{d.policy.version}</h3>
        <pre>{pretty({ automated: d.original, effective: d.effective })}</pre>
        {d.findings?.map((x, i) => (
          <div key={x.id}>
            <h3>
              {x.dimension} · {x.label}
            </h3>
            <p>
              {x.id} · {d.originalRows[i].state} → {x.state} · Risk{" "}
              {d.originalRows[i].risk ?? "Unknown"} → {x.risk ?? "Unknown"} ·
              Confidence {x.confidence ?? "Unknown"}
            </p>
            <pre>{pretty(x.evidence)}</pre>
            <p>{x.remediation}</p>
          </div>
        ))}
        <h3>Decisions and history</h3>
        <pre>
          {pretty({
            history: d.history,
            proof: d.proof,
            revision: r.revision,
            status: r.status,
            deleted: d.deleted,
            finished: d.finished,
          })}
        </pre>
        <p>
          Limited catalog and sampled evidence. Model scores are uncalibrated.
          Human review is required.
        </p>
      </section>
    </>
  );
}
async function update(url, body) {
  if (!confirm("Confirm this change?")) return;
  try {
    await api(url, body);
    location.reload();
  } catch (e) {
    alert(e.message);
  }
}
function Admin({ policy }) {
  if (!has("admin"))
    return (
      <article>
        <Context
          data={{
            email: me.email,
            organization: me.org,
            roles: me.roles,
            retention: me.retention + " days",
          }}
        />
        <p>Contact your administrator for removal requests.</p>
      </article>
    );
  return <Controls policy={policy} />;
}
function PolicyFields({ value, edit }) {
  let p;
  try {
    p = JSON.parse(value);
  } catch {
    return <p role="alert">Fix the policy JSON to resume editing.</p>;
  }
  if (
    !Array.isArray(p?.rules) ||
    p.rules.some((r) => !r?.selectors || typeof r.selectors !== "object")
  )
    return <p role="alert">Missing rules or selectors.</p>;
  function change(obj, k, v) {
    if (v === "" && k !== "value" && p.rules.some((r) => r.selectors === obj))
      delete obj[k];
    else obj[k] = v;
    edit(pretty(p));
  }
  return (
    <>
      <Field
        name="Visual model flag threshold"
        type="number"
        min="0"
        max="1"
        step=".01"
        value={p.threshold}
        set={(v) => change(p, "threshold", Number(v))}
      />
      {p.rules.map((r, i) => (
        <details key={i}>
          <summary>
            {r.id} · {r.label} · {r.action}
          </summary>
          <div className="fields">
            {Object.entries({
              label: null,
              field: [
                "license",
                "ai",
                "proof",
                "voice",
                "purpose",
                "source",
                "campaign",
                "mark",
                "score",
                "credentials",
                "brand",
                "region",
                "channel",
                "audience",
                "type",
              ],
              op: ["equals", "in", "missing", "at least"],
              value: null,
              action: ["allow", "flag", "block"],
              source: null,
              remediation: null,
            }).map(([k, options]) => (
              <Field
                key={k}
                name={k}
                options={options}
                value={r[k]}
                set={(v) => change(r, k, v)}
              />
            ))}
            {[
              "region",
              "channel",
              "brand",
              "audience",
              "type",
              "campaign",
              "purpose",
            ].map((k) => (
              <Field
                key={k}
                name={k + " selector"}
                placeholder="Any"
                required={false}
                value={r.selectors[k]}
                set={(v) => change(r.selectors, k, v)}
              />
            ))}
            {["enabled", "required", "hard"].map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={!!r[k]}
                  onChange={(e) => change(r, k, e.target.checked)}
                />
                {k}
              </label>
            ))}
          </div>
        </details>
      ))}
    </>
  );
}
function Controls({ policy }) {
  const [cfg, loading] = useData("/settings"),
    [text, edit] = useState(null),
    [result, show] = useState("");
  if (!cfg) return loading;
  const draft = text ?? pretty(cfg.draft || cfg.policies.at(-1));
  async function handle(op) {
    try {
      const data = JSON.parse(draft);
      if (op === "preview") show(pretty(await api("/policies/preview", data)));
      else update("/policies/" + op, data);
    } catch (e) {
      show(e.message);
    }
  }
  return policy ? (
    <article>
      <h3>Organization demo · v{me.policy}</h3>
      <p>
        Publishing invalidates current approvals. Use selectors such as{" "}
        {'{"region":"US","channel":"Web"}'}. Preview tests an unknown license
        and AI declaration on a US Web image.
      </p>
      <PolicyFields value={draft} edit={edit} />
      <details>
        <summary>Advanced policy JSON</summary>
        <textarea
          aria-label="Policy JSON"
          value={draft}
          onChange={(e) => edit(e.target.value)}
        />
      </details>
      <div className="row">
        <button
          onClick={() => {
            try {
              const p = JSON.parse(draft);
              p.rules.push({
                ...p.rules[0],
                id: crypto.randomUUID(),
                label: "New rule",
                action: "flag",
                hard: false,
              });
              edit(pretty(p));
            } catch {
              show("Invalid JSON");
            }
          }}
        >
          Add rule
        </button>
        {["preview", "draft", "publish"].map((x) => (
          <button key={x} onClick={() => handle(x)}>
            {x === "draft" ? "Save draft" : x}
          </button>
        ))}
      </div>
      <pre>{result}</pre>
      {cfg.policies.map((p) => (
        <details key={p.version}>
          <summary>Published v{p.version}</summary>
          <pre>{pretty(p)}</pre>
        </details>
      ))}
    </article>
  ) : (
    <>
      <article>
        <h3>Workspace limits</h3>
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault();
            update("/settings", Object.fromEntries(new FormData(e.target)));
          }}
        >
          {Object.entries({ ...me.limits, retention: me.retention }).map(
            ([k, v]) => (
              <Field
                key={k}
                type="number"
                name={k}
                min={1}
                defaultValue={v}
                label={
                  k +
                  (k === "retention"
                    ? " (days until automatic deletion)"
                    : " MB")
                }
              />
            ),
          )}
          <button>Save limits</button>
        </form>
      </article>
      <article>
        <h3>Members</h3>
        {cfg.members.map((m) => (
          <p key={m.email}>
            {m.email} · {m.roles.join(", ")}
          </p>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.target);
            update("/members", {
              ...Object.fromEntries(f),
              roles: f.getAll("roles"),
            });
          }}
        >
          <Field name="email" type="email" />
          <Field
            name="password"
            label="Password for new accounts only"
            type="password"
            required={false}
          />
          <div className="row">
            {roleNames.map((r) => (
              <label key={r}>
                <input type="checkbox" name="roles" value={r} />
                {r}
              </label>
            ))}
          </div>
          <button>Create member or replace roles</button>
        </form>
      </article>
    </>
  );
}
function Registry({ face }) {
  const [rows, loading] = useData("/references");
  if (!rows) return loading;
  return (
    <>
      <article>
        <h3>
          {face ? "Optional adult enrollment" : "Authorized reference catalog"}
        </h3>
        <p>
          {face
            ? "Your portrait is processed locally on the server. Only a numerical face descriptor is stored for organization matching. Withdrawal removes the descriptor. Use a specific purpose, region and channel."
            : "Use * for unrestricted scope. Matching checks whole frames and exact file hashes. Confirm authorization before activating any enrollment."}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.target),
              info = Object.fromEntries(f);
            delete info.media;
            info.consent = true;
            if (face)
              Object.assign(info, {
                kind: "Face",
                name: "Self",
                origin: "Self",
                license: "Consent",
              });
            const body = new FormData();
            body.append("info", pretty(info));
            body.append("media", f.get("media"));
            update("/references", body);
          }}
        >
          <div className="fields">
            {!face && (
              <Field name="kind" options={["Copyright", "Trademark"]} />
            )}
            {[
              ...(face ? [] : ["name", "origin", "license"]),
              "region",
              "purpose",
              "channel",
              "expiry",
            ].map((k) => (
              <Field
                key={k}
                name={k}
                type={k === "expiry" ? "date" : "text"}
                label={k === "name" ? "Owner / mark name" : k}
              />
            ))}
          </div>
          <Field name="media" type="file" />
          <label>
            <input type="checkbox" required />
            {face
              ? "I am 18 or older. This is my own face and I consent to matching for the stated use."
              : "I have authorization to add this reference."}
          </label>
          <button>Submit reference</button>
        </form>
      </article>
      {rows
        .filter((r) => !face || (r.mine && r.info.kind === "Face"))
        .map(({ info, id, mine }) => (
          <article key={id}>
            <h3>
              {info.name} · {info.status}
            </h3>
            <Context data={{ id, ...info }} />
            <div className="row">
              {!mine &&
                has("admin") &&
                info.status === "Pending verification" && (
                  <button
                    onClick={() =>
                      update("/references/" + id + "/Activate", {})
                    }
                  >
                    Consent verified · Activate
                  </button>
                )}
              {info.status !== "Withdrawn" && (
                <button
                  onClick={() => update("/references/" + id + "/Withdraw", {})}
                >
                  Withdraw
                </button>
              )}
            </div>
          </article>
        ))}
    </>
  );
}
async function start() {
  const root = createRoot(document.getElementById("root"));
  if (sessionStorage.token)
    try {
      me = await api("/me");
    } catch (e) {
      if (path != "/") {
        root.render(
          <p role="alert">
            {e.message} <a href="/login">Sign in</a>
          </p>,
        );
        return;
      }
    }
  root.render(
    path === "/" ? (
      <Landing user={me} />
    ) : !me || path === "/login" ? (
      <Login />
    ) : (
      <Workspace />
    ),
  );
}
start();
