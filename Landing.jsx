import React, { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ScanFace,
  ScanLine,
  ShieldCheck,
  Layers3,
  Menu,
  X,
  ChevronDown,
  Fingerprint,
  Scale,
  Orbit,
} from "lucide-react";
import Lens from "./Lens";
export function Logo() {
  return (
    <a className="logo" href="/">
      <svg viewBox="0 0 40 36" width="38" fill="currentColor">
        <path d="M0 2h9l11 20 5-9h8L20 36z" />
        <path fill="#9abff6" d="M16 2h8l-4 7zm15 0h9l-5 8h-9z" />
      </svg>
      VERITAS
    </a>
  );
}
export const dimensions = [
  "Provenance",
  "Rights exposure",
  "Deployment readiness",
];
const content = [
  "Inspect origin, content credentials and signs of AI generation.",
  "Check for potential copyright, trademark and likeness concerns.",
  "Evaluate intended use against your organization’s policies.",
];
const icons = [Fingerprint, Scale, ShieldCheck];
export function Landing({ user }) {
  const [menu, set] = useState(false);
  const dest = user ? "/dashboard" : "/login";
  return (
    <div className="home">
      <header>
        <div className="wrap nav">
          <Logo />
          <nav className={menu ? "show" : ""} onClick={() => set(false)}>
            <a href="#overview">Overview</a>
            <a href="#process">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a href={dest} className="btn">
            {user ? "Workspace" : "Sign in"} <ArrowUpRight size={17} />
          </a>
          <button
            className="mobile"
            aria-label="Navigation"
            onClick={() => set(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="wrap">
        <section id="overview" className="hero">
          <div className="pitch">
            <div className="kicker">
              <span />
              Media compliance engine
            </div>
            <h1>
              Inspect media
              <br />
              before it becomes
              <br />
              <em>public.</em>
            </h1>
            <p>
              Review images, video, and audio for authenticity, rights risks,
              and policy compliance in one workspace.
            </p>
            <div className="row">
              <a href={dest} className="btn primary">
                Open workspace <ArrowRight size={19} />
              </a>
              <a href="#process" className="btn">
                How it works <ChevronDown size={17} />
              </a>
            </div>
          </div>
          <div className="visual">
            <Lens />
          </div>
        </section>
        <section className="grid pillars">
          {dimensions.map((d, i) => {
            const Icon = icons[i];
            return (
              <article key={d}>
                <div className="row between">
                  <Icon size={30} strokeWidth={1.5} />
                  <small>0{i + 1}</small>
                </div>
                <h3>{d}</h3>
                <p>{content[i]}</p>
              </article>
            );
          })}
        </section>
        <section id="process" className="info">
          <div className="kicker">
            <span />
            How it works
          </div>
          <h2>From upload to decision</h2>
          <div className="grid">
            {["Submit media", "Inspect evidence", "Record a decision"].map(
              (x, i) => (
                <div key={x}>
                  <h3>
                    {i + 1}. {x}
                  </h3>
                  <p>
                    {
                      [
                        "Add the original asset, publication context and any supporting permissions.",
                        "Explore the three assessments, review coverage and follow the evidence behind each recommendation.",
                        "A separate reviewer can request changes, approve an eligible version or block it. Export a versioned report.",
                      ][i]
                    }
                  </p>
                </div>
              ),
            )}
          </div>
        </section>
        <section className="info" id="faq">
          <h2>Frequently asked questions</h2>
          {[
            [
              "What does a GO mean?",
              "The recorded checks allow human review for approval. No media is published.",
            ],
            [
              "Can Veritas certify ownership or authenticity?",
              "No. This prototype surfaces potential issues within a limited catalog. Model scores can be wrong and missing signals do not establish safety.",
            ],
            [
              "How is media handled?",
              "Authorized workspace members can access submissions. Inference runs on the application server. Only submit authorized media. Contact your workspace administrator for deletion. Adult face enrollment is separate and optional.",
            ],
          ].map(([a, b]) => (
            <details key={a}>
              <summary>{a}</summary>
              <p>{b}</p>
            </details>
          ))}
        </section>
        <footer>Veritas · Review prototype · Human approval required</footer>
      </main>
    </div>
  );
}
