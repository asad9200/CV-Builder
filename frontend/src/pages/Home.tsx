/**
 * Home.jsx — Premium Resume Builder Landing Page
 * 
 * Features:
 *  • Dark / Light mode toggle (system preference + manual)
 *  • Muted, professional slate-indigo accent palette
 *  • Playfair Display (display) + Instrument Sans (body)
 *  • Scroll-reveal animations (IntersectionObserver)
 *  • Animated number counters
 *  • Floating resume mock-up with badge chips
 *  • Cursor glow (desktop only)
 *  • No pricing section
 *  • Fully self-contained (styles embedded)
 *
 * Dependencies: react-router-dom, antd, lucide-react
 */

import { Link } from 'react-router-dom';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Col, ConfigProvider, Progress, Row, theme as antTheme } from 'antd';
import {
  ArrowRight, Bot, CheckCircle2, Download,
  LayoutTemplate, Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/* ─── data ──────────────────────────────────────────────────────────────── */
const heroStats = [
  { value: '3',    suffix: ' steps', label: 'Guided flow' },
  { value: 'Live', suffix: '',       label: 'Preview updates' },
  { value: '1',    suffix: ' click', label: 'Export-ready output' },
];

const features = [
  {
    icon: Bot,
    title: 'AI-Guided Content',
    desc: 'Turn rough experience notes into polished, recruiter-ready resume sections — zero friction, all clarity.',
  },
  {
    icon: LayoutTemplate,
    title: 'Editorial Precision',
    desc: 'Balanced grids, deliberate spacing, and a sharp typographic scale that signals professionalism instantly.',
  },
  {
    icon: Download,
    title: 'Export Confidence',
    desc: 'One-click PDF output that reads brilliantly on screen, in print, and inside every ATS pipeline.',
  },
];

const steps = [
  { title: 'Start with your story',    desc: 'Share your background, skills, and achievements in a guided conversational flow.' },
  { title: 'Shape the design',         desc: 'Pick a template, adjust accent colours, and watch the live preview mirror every decision.' },
  { title: 'Refine with confidence',   desc: 'Polish the structure and wording until every section is calm, readable, and compelling.' },
  { title: 'Export and apply',         desc: 'Download a print-perfect CV ready to send, submit, and reuse across every application.' },
];

const testimonials = [
  { initials: 'JS', name: 'Jordan Smith',  role: 'Product Manager',   stars: 5, quote: 'This builder helped me land interviews within two weeks. The live preview made every iteration feel effortless.' },
  { initials: 'AM', name: 'Alex Morgan',   role: 'UX Designer',       stars: 5, quote: 'Exported a professional PDF in one click. The typography choices alone set my resume apart from every other applicant.' },
  { initials: 'RK', name: 'Riya Kapoor',  role: 'Software Engineer', stars: 5, quote: 'The structured layout kept everything consistent. I went from chaos to a polished CV in under an hour.' },
];

const metrics = [
  { val: '92',  sfx: '%',     lbl: 'Layout balance score' },
  { val: '4',   sfx: 'x',    lbl: 'More polished sections' },
  { val: '100', sfx: 'k+',   lbl: 'Job seekers served' },
  { val: '1',   sfx: ' click', lbl: 'Full export flow' },
];

/* ─── animated counter ──────────────────────────────────────────────────── */
function Counter({ val, sfx }: { val: string | number; sfx?: string }) {
  const numericTarget = Number(val);
  const isStringTarget = isNaN(numericTarget);
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (isStringTarget) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let cur = 0;
      const step = numericTarget / 50;
      const tick = () => {
        cur = Math.min(cur + step, numericTarget);
        setN(Math.round(cur));
        if (cur < numericTarget) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [isStringTarget, numericTarget]);
  return <span ref={ref}>{isStringTarget ? val : n}{sfx}</span>;
}

/* ─── theme toggle hook ─────────────────────────────────────────────────── */
function useTheme(): [boolean, () => void] {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('cv-theme');
      if (stored) return stored === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });
  const toggle = useCallback(() => {
    setDark(d => {
      const next = !d;
      localStorage.setItem('cv-theme', next ? 'dark' : 'light');
      return next;
    });
  }, []);
  return [dark, toggle];
}

/* ─── main component ────────────────────────────────────────────────────── */
export default function Home() {
  const [dark] = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* scroll reveal */
  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.rv').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* cursor glow — desktop only */
  useEffect(() => {
    const g = document.getElementById('cv-glow');
    if (!g || window.matchMedia('(pointer: coarse)').matches) return;
    const move = (e: MouseEvent) => {
      g.style.left = `${e.clientX}px`;
      g.style.top = `${e.clientY}px`;
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  const d = dark; /* shorthand for class logic */

  return (
    <ConfigProvider
      theme={{
        algorithm: d ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#5b7fa6',
          borderRadius: 14,
          fontFamily: '"Instrument Sans", "DM Sans", sans-serif',
        },
      }}
    >
      <style>{css(d)}</style>

      {/* cursor glow */}
      <div id="cv-glow" aria-hidden />

      <div className={`cv-root app-page ${d ? 'cv-dark' : 'cv-light'}`}>
        <div className="min-h-screen flex flex-col">
          <div className="builder-no-print">
            <Navbar />
          </div>

          <main className="flex-1 cv-page-body">
          {/* ══════════════════════════════════════════
              HERO
          ══════════════════════════════════════════ */}
          <section className="cv-hero">
            <div className="cv-hero-bg">
              <div className="cv-blob cv-blob-a" />
              <div className="cv-blob cv-blob-b" />
              <div className="cv-grid-dots" />
            </div>

            <div className="cv-wrap">
              <Row gutter={[56, 48]} align="middle">
                {/* copy */}
                <Col xs={24} lg={13}>
                  <div className="rv rv-left">
                    <div className="cv-eyebrow">
                      <Sparkles size={13} strokeWidth={2.5} />
                      AI-Powered Resume Studio
                    </div>

                    <h1 className="cv-h1">
                      A resume that earns<br />
                      <em>attention</em> before<br />
                      a word is read.
                    </h1>

                    <p className="cv-hero-sub">
                      Polished AI-assisted design system for CVs — live feedback, deliberate structure,
                      and a one-click export path built for professionals.
                    </p>

                    <div className="cv-hero-btns">
                      <Link to="/builder">
                        <button className="cv-btn-solid">
                          Start Building <ArrowRight size={15} strokeWidth={2.5} />
                        </button>
                      </Link>
                      <Link to="/templates">
                        <button className="cv-btn-outline">Explore Templates</button>
                      </Link>
                    </div>

                    <div className="cv-stats">
                      {heroStats.map(({ value, suffix, label }) => (
                        <div className="cv-stat" key={label}>
                          <span className="cv-stat-n"><Counter val={value} sfx={suffix} /></span>
                          <span className="cv-stat-l">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Col>

                {/* visual */}
                <Col xs={24} lg={11}>
                  <div className="rv rv-right cv-visual-wrap">
                    <div className="cv-mock">
                      {/* resume skeleton */}
                      <div className="cv-mock-top">
                        <div className="cv-mock-avi" />
                        <div style={{ flex: 1 }}>
                          <div className="cv-ml high" style={{ width: '72%' }} />
                          <div className="cv-ml accent" style={{ width: '48%', marginTop: 8 }} />
                        </div>
                      </div>
                      <div className="cv-mock-divider" />
                      <div className="cv-mock-sec">Experience</div>
                      {[88, 66, 76, 55].map((w, i) => (
                        <div key={i} className="cv-ml" style={{ width: `${w}%`, animationDelay: `${i * 0.12}s` }} />
                      ))}
                      <div className="cv-mock-sec" style={{ marginTop: 18 }}>Skills</div>
                      <div className="cv-mock-chips">
                        {['React', 'TypeScript', 'Figma', 'Node.js'].map(s => (
                          <span key={s} className="cv-mock-chip">{s}</span>
                        ))}
                      </div>

                      {/* floating info cards */}
                      <div className="cv-fc cv-fc-top">
                        <div className="cv-fc-icon">🤖</div>
                        <div>
                          <div className="cv-fc-title">AI Assistant</div>
                          <div className="cv-fc-sub">Conversation-led flow</div>
                        </div>
                      </div>

                      <div className="cv-fc cv-fc-left">
                        <div className="cv-fc-icon">⚡</div>
                        <div>
                          <div className="cv-fc-title">Live Preview</div>
                          <div className="cv-fc-sub">Updates in real-time</div>
                        </div>
                      </div>

                      <div className="cv-fc cv-fc-bot">
                        <Progress
                          type="circle" percent={92} size={40}
                          strokeColor="#5b7fa6"
                          trailColor="rgba(91,127,166,0.15)"
                          strokeWidth={9}
                          format={p => <span style={{ fontSize: 10, fontWeight: 700, color: '#5b7fa6' }}>{p}%</span>}
                        />
                        <div>
                          <div className="cv-fc-title">ATS Score</div>
                          <div className="cv-fc-sub">Recruiter-ready</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </section>

          {/* ══════════════════════════════════════════
              TRUST STRIP
          ══════════════════════════════════════════ */}
          <div className="cv-trust rv">
            <div className="cv-wrap cv-trust-inner">
              <span className="cv-trust-copy">Trusted by <strong>100 000+</strong> professionals at</span>
              <div className="cv-trust-logos">
                {['Google', 'Amazon', 'Microsoft', 'Stripe', 'Shopify', 'Notion'].map(n => (
                  <span key={n} className="cv-trust-logo">{n}</span>
                ))}
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              FEATURES
          ══════════════════════════════════════════ */}
          <section className="cv-section">
            <div className="cv-wrap">
              <div className="cv-sec-head rv">
                <span className="cv-label">Why it works</span>
                <h2 className="cv-h2">Structure, motion, and clarity<br /><em>in every surface.</em></h2>
                <p className="cv-sec-sub">Every layer uses deliberate spacing and soft motion so the result feels premium — not busy.</p>
              </div>

              <div className="cv-feat-grid">
                {features.map(({ icon: Icon, title, desc }, i) => (
                  <div className={`cv-feat-card rv rv-up-${i}`} key={title}>
                    <div className="cv-feat-ico"><Icon size={20} strokeWidth={1.8} /></div>
                    <h3 className="cv-feat-title">{title}</h3>
                    <p className="cv-feat-desc">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════
              METRICS BAND
          ══════════════════════════════════════════ */}
          <div className="cv-metrics-band">
            <div className="cv-wrap">
              <Row gutter={[0, 24]}>
                {metrics.map(({ val, sfx, lbl }, i) => (
                  <Col xs={12} md={6} key={lbl}>
                    <div className={`cv-metric rv rv-up-${i}`}>
                      <div className="cv-metric-n"><Counter val={val} sfx={sfx} /></div>
                      <div className="cv-metric-l">{lbl}</div>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              SHOWCASE / TEMPLATES
          ══════════════════════════════════════════ */}
          <section className="cv-section cv-showcase-sec">
            <div className="cv-wrap">
              <Row gutter={[64, 48]} align="middle">
                <Col xs={24} lg={12}>
                  {/* stacked template preview */}
                  <div className="cv-tpl-stack rv rv-left">
                    <div className="cv-tpl cv-tpl-c" />
                    <div className="cv-tpl cv-tpl-b" />
                    <div className="cv-tpl cv-tpl-a">
                      <div className="cv-tpl-stripe" />
                      {[100, 76, 90, 62, 82].map((w, i) => (
                        <div key={i} className="cv-tpl-line" style={{ width: `${w}%` }} />
                      ))}
                      <div className="cv-tpl-tag">Modern · Executive · Minimal</div>
                    </div>
                  </div>
                </Col>

                <Col xs={24} lg={12}>
                  <div className="rv rv-right">
                    <span className="cv-label">Templates</span>
                    <h2 className="cv-h2">Layouts built to<br /><em>convert.</em></h2>
                    <p className="cv-sec-sub">Choose a template that matches your industry and communicates the clarity every recruiter expects.</p>
                    <ul className="cv-checklist">
                      {['Readable section hierarchy & spacing', 'Print and ATS-ready export margins', 'Clean typographic scale and emphasis'].map(p => (
                        <li key={p}><CheckCircle2 size={15} strokeWidth={2.5} /><span>{p}</span></li>
                      ))}
                    </ul>
                    <Link to="/templates">
                      <button className="cv-btn-solid">Browse Templates <ArrowRight size={15} strokeWidth={2.5} /></button>
                    </Link>
                  </div>
                </Col>
              </Row>
            </div>
          </section>

          {/* ══════════════════════════════════════════
              PROCESS
          ══════════════════════════════════════════ */}
          <section className="cv-section cv-process-sec">
            <div className="cv-wrap">
              <div className="cv-sec-head rv">
                <span className="cv-label">Process</span>
                <h2 className="cv-h2">Idea to export in<br /><em>four clear steps.</em></h2>
              </div>

              <div className="cv-steps">
                {steps.map(({ title, desc }, i) => (
                  <div className={`cv-step rv rv-up-${i}`} key={title}>
                    <div className="cv-step-num">0{i + 1}</div>
                    <div className="cv-step-connector" />
                    <div className="cv-step-body">
                      <h3 className="cv-step-title">{title}</h3>
                      <p className="cv-step-desc">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════
              TESTIMONIALS
          ══════════════════════════════════════════ */}
          <section className="cv-section cv-testi-sec">
            <div className="cv-wrap">
              <div className="cv-sec-head rv">
                <span className="cv-label">Testimonials</span>
                <h2 className="cv-h2">Loved by <em>professionals.</em></h2>
              </div>

              <div className="cv-testi-grid">
                {testimonials.map(({ initials, name, role, quote }, i) => (
                  <div className={`cv-testi rv rv-up-${i}`} key={name}>
                    <div className="cv-testi-stars">{'★'.repeat(5)}</div>
                    <p className="cv-testi-q">"{quote}"</p>
                    <div className="cv-testi-meta">
                      <div className="cv-testi-avi">{initials}</div>
                      <div>
                        <div className="cv-testi-name">{name}</div>
                        <div className="cv-testi-role">{role}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════
              FINAL CTA
          ══════════════════════════════════════════ */}
          <section className="cv-cta rv">
            <div className="cv-cta-blob cv-cta-blob-a" />
            <div className="cv-cta-blob cv-cta-blob-b" />
            <div className="cv-wrap cv-cta-inner">
              <div className="cv-eyebrow" style={{ justifyContent: 'center', marginBottom: 24 }}>
                <Sparkles size={13} strokeWidth={2.5} /> Ready when you are
              </div>
              <h2 className="cv-cta-h">
                Create a resume that looks<br />
                <em>considered</em> before anyone<br />
                reads the content.
              </h2>
              <p className="cv-cta-sub">Start for free — create, preview, and export without friction.</p>
              <div className="cv-cta-btns">
                <Link to="/builder">
                  <button className="cv-btn-solid cv-btn-lg">
                    Get Started Free <ArrowRight size={16} strokeWidth={2.5} />
                  </button>
                </Link>
                <Link to="/templates">
                  <button className="cv-btn-outline cv-btn-lg">View Templates</button>
                </Link>
              </div>
              <div className="cv-cta-chips">
                {['⚡ Live preview', '🎨 Premium templates', '📄 1-click export', '🤖 AI assistance'].map(c => (
                  <span key={c} className="cv-cta-chip">{c}</span>
                ))}
              </div>
            </div>
          </section>
          </main>

          <div className="builder-no-print">
            <Footer />
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}

/* ─── styles ─────────────────────────────────────────────────────────────── */
const css = (dark: boolean) => `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&family=Instrument+Sans:wght@400;500;600;700&display=swap');

/* ── tokens ── */
.cv-dark {
  --bg:      #0e1117;
  --bg2:     #141720;
  --bg3:     #1a1f2e;
  --border:  rgba(255,255,255,0.07);
  --border2: rgba(255,255,255,0.12);
  --text:    #dde1ec;
  --muted:   rgba(221,225,236,0.50);
  --muted2:  rgba(221,225,236,0.30);
  --accent:  #5b7fa6;
  --acc-dim: rgba(91,127,166,0.14);
  --acc-glo: rgba(91,127,166,0.28);
  --acc-str: rgba(91,127,166,0.55);
  --shadow:  0 20px 60px rgba(0,0,0,0.55);
  --shadow2: 0 4px 20px rgba(0,0,0,0.40);
}
.cv-light {
  --bg:      #f6f5f2;
  --bg2:     #ffffff;
  --bg3:     #eeece8;
  --border:  rgba(0,0,0,0.07);
  --border2: rgba(0,0,0,0.13);
  --text:    #1c1f29;
  --muted:   rgba(28,31,41,0.52);
  --muted2:  rgba(28,31,41,0.30);
  --accent:  #3f6491;
  --acc-dim: rgba(63,100,145,0.10);
  --acc-glo: rgba(63,100,145,0.20);
  --acc-str: rgba(63,100,145,0.45);
  --shadow:  0 20px 60px rgba(0,0,0,0.10);
  --shadow2: 0 4px 16px rgba(0,0,0,0.08);
}

/* ── base ── */
.cv-page-body, .cv-page-body *, .cv-page-body *::before, .cv-page-body *::after { box-sizing: border-box; margin: 0; padding: 0; }
.cv-root {
  background: var(--bg);
  color: var(--text);
  font-family: 'Instrument Sans', sans-serif;
  min-height: 100vh;
  overflow-x: hidden;
  transition: background 0.35s ease, color 0.35s ease;
}
.cv-page-body a { text-decoration: none; color: inherit; }
.cv-page-body button { font-family: 'Instrument Sans', sans-serif; }

/* ── cursor glow ── */
#cv-glow {
  position: fixed; pointer-events: none; z-index: 9999;
  width: 600px; height: 600px;
  transform: translate(-50%,-50%);
  background: radial-gradient(circle, var(--acc-dim) 0%, transparent 65%);
  transition: left 0.1s linear, top 0.1s linear;
}

/* ── theme toggle ── */
.cv-theme-btn {
  position: fixed; top: 18px; right: 20px; z-index: 1000;
  display: flex; align-items: center; gap: 7px;
  padding: 8px 16px; border-radius: 100px; cursor: pointer;
  background: var(--bg2); border: 1px solid var(--border2);
  color: var(--muted); font-size: 13px; font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: var(--shadow2);
}
.cv-theme-btn:hover { color: var(--accent); border-color: var(--acc-str); }

/* ── layout ── */
.cv-wrap { max-width: 1160px; margin: 0 auto; padding: 0 28px; }

/* ── scroll reveal ── */
.rv {
  opacity: 0; transform: translateY(36px);
  transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
}
.rv.rv-left  { transform: translateX(-36px); }
.rv.rv-right { transform: translateX(36px); }
.rv.rv-in    { opacity: 1 !important; transform: none !important; }
.rv-up-0 { transition-delay: 0.05s; }
.rv-up-1 { transition-delay: 0.18s; }
.rv-up-2 { transition-delay: 0.31s; }
.rv-up-3 { transition-delay: 0.44s; }

/* ── typography ── */
.cv-h1 {
  font-family: 'Playfair Display', serif;
  font-size: clamp(2.6rem, 5.5vw, 4.2rem);
  font-weight: 900; line-height: 1.08;
  letter-spacing: -0.025em; color: var(--text);
  margin-bottom: 24px;
}
.cv-h1 em { font-style: italic; color: var(--accent); }
.cv-h2 {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.9rem, 3.6vw, 3rem);
  font-weight: 900; line-height: 1.12;
  letter-spacing: -0.02em; color: var(--text);
  margin-bottom: 16px;
}
.cv-h2 em { font-style: italic; color: var(--accent); }

.cv-eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 15px; border-radius: 100px;
  background: var(--acc-dim); border: 1px solid var(--acc-str);
  color: var(--accent); font-size: 12.5px; font-weight: 700;
  letter-spacing: 0.04em; margin-bottom: 24px;
}
.cv-label {
  display: block;
  font-size: 11.5px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.12em;
  color: var(--accent); margin-bottom: 14px;
}

/* ── buttons ── */
.cv-btn-solid {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 13px 26px; border-radius: 100px; border: none; cursor: pointer;
  background: var(--accent); color: #fff;
  font-size: 14.5px; font-weight: 700;
  transition: all 0.3s cubic-bezier(0.22,1,0.36,1);
  box-shadow: 0 4px 20px var(--acc-glo);
}
.cv-btn-solid:hover { transform: translateY(-2px); box-shadow: 0 8px 28px var(--acc-str); filter: brightness(1.1); }
.cv-btn-outline {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 12px 26px; border-radius: 100px; cursor: pointer;
  background: transparent; border: 1.5px solid var(--border2);
  color: var(--muted); font-size: 14.5px; font-weight: 600;
  transition: all 0.3s ease;
}
.cv-btn-outline:hover { border-color: var(--acc-str); color: var(--accent); }
.cv-btn-lg { padding: 16px 34px; font-size: 16px; }

/* ══════════════════════════════════════════
   HERO
══════════════════════════════════════════ */
.cv-hero {
  position: relative; min-height: 100vh;
  display: flex; align-items: center;
  padding: 110px 0 80px; overflow: hidden;
}
.cv-hero-bg { position: absolute; inset: 0; z-index: 0; }

.cv-blob {
  position: absolute; border-radius: 50%;
  filter: blur(90px); opacity: ${dark ? '0.38' : '0.22'};
  animation: cvFloat 12s ease-in-out infinite alternate;
}
.cv-blob-a {
  width: 560px; height: 560px;
  background: radial-gradient(circle, var(--accent), transparent 70%);
  top: -160px; left: -140px; animation-duration: 13s;
}
.cv-blob-b {
  width: 420px; height: 420px;
  background: radial-gradient(circle, ${dark ? 'rgba(120,170,220,0.4)' : 'rgba(90,140,200,0.3)'}, transparent 70%);
  bottom: -80px; right: -60px; animation-duration: 16s; animation-delay: -5s;
}
@keyframes cvFloat {
  from { transform: translate(0,0) scale(1); }
  to   { transform: translate(24px,-32px) scale(1.07); }
}

.cv-grid-dots {
  position: absolute; inset: 0;
  background-image: radial-gradient(circle, ${dark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.055)'} 1px, transparent 1px);
  background-size: 30px 30px;
  mask-image: radial-gradient(ellipse at 55% 45%, black 20%, transparent 72%);
}
.cv-hero .cv-wrap { position: relative; z-index: 1; }

.cv-hero-sub {
  font-size: 16.5px; color: var(--muted); line-height: 1.72;
  max-width: 510px; margin-bottom: 36px;
}
.cv-hero-btns { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 48px; }

/* stats */
.cv-stats {
  display: flex; gap: 0; 
  border: 1px solid var(--border2); border-radius: 16px;
  overflow: hidden; width: fit-content;
  background: var(--bg2);
  box-shadow: var(--shadow2);
}
.cv-stat {
  display: flex; flex-direction: column; align-items: center;
  padding: 16px 28px; gap: 4px;
  border-right: 1px solid var(--border);
}
.cv-stat:last-child { border-right: none; }
.cv-stat-n {
  font-family: 'Playfair Display', serif;
  font-size: 1.55rem; font-weight: 900; color: var(--accent);
}
.cv-stat-l { font-size: 11.5px; color: var(--muted2); font-weight: 500; }

/* ── hero visual ── */
.cv-visual-wrap { display: flex; justify-content: center; align-items: center; }
.cv-mock {
  position: relative; width: 330px; max-width: 100%;
  background: var(--bg2); border: 1px solid var(--border2);
  border-radius: 18px; padding: 24px 22px;
  box-shadow: var(--shadow);
  animation: cvMockFloat 6s ease-in-out infinite;
}
@keyframes cvMockFloat {
  0%,100% { transform: translateY(0) rotate(-0.8deg); }
  50%      { transform: translateY(-12px) rotate(0.4deg); }
}
.cv-mock-top { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.cv-mock-avi {
  width: 48px; height: 48px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent), ${dark ? '#3a5580' : '#2a4060'});
}
.cv-mock-divider { height: 1px; background: var(--border); margin: 14px 0; }
.cv-mock-sec {
  font-size: 9px; font-weight: 700; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--muted2); margin-bottom: 9px;
}
.cv-ml {
  height: 9px; border-radius: 3px; margin-bottom: 9px;
  background: ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'};
  animation: cvShimmer 2.2s ease-in-out infinite alternate;
}
.cv-ml.high   { height: 13px; background: ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.11)'}; }
.cv-ml.accent { background: var(--acc-dim); }
@keyframes cvShimmer {
  from { opacity: 0.5; } to { opacity: 1; }
}
.cv-mock-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.cv-mock-chip {
  padding: 3px 10px; border-radius: 100px; font-size: 10px; font-weight: 600;
  background: var(--acc-dim); border: 1px solid var(--acc-str); color: var(--accent);
}

/* floating cards */
.cv-fc {
  position: absolute; display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; border-radius: 12px;
  background: ${dark ? 'rgba(20,23,32,0.88)' : 'rgba(255,255,255,0.90)'};
  border: 1px solid var(--border2);
  backdrop-filter: blur(16px); white-space: nowrap;
  box-shadow: var(--shadow2);
}
.cv-fc-top  { top: -18px; right: -56px; animation: cvFcFloat 7s ease-in-out infinite; }
.cv-fc-left { top: 38%;   left: -72px;  animation: cvFcFloat 9s ease-in-out infinite; animation-delay: -2.5s; }
.cv-fc-bot  { bottom: 16px; right: -52px; animation: cvFcFloat 5.5s ease-in-out infinite; animation-delay: -4s; }
@keyframes cvFcFloat {
  0%,100% { transform: translateY(0); }
  50%     { transform: translateY(-7px); }
}
.cv-fc-icon  { font-size: 20px; }
.cv-fc-title { font-size: 12px; font-weight: 700; color: var(--text); }
.cv-fc-sub   { font-size: 10.5px; color: var(--muted); }

/* ══════════════════════════════════════════
   TRUST STRIP
══════════════════════════════════════════ */
.cv-trust {
  background: var(--bg2);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  padding: 22px 0;
}
.cv-trust-inner { display: flex; align-items: center; gap: 28px; flex-wrap: wrap; }
.cv-trust-copy { font-size: 13px; color: var(--muted2); white-space: nowrap; }
.cv-trust-copy strong { color: var(--accent); }
.cv-trust-logos { display: flex; gap: 10px; flex-wrap: wrap; }
.cv-trust-logo {
  padding: 4px 14px; border-radius: 100px;
  font-size: 12px; font-weight: 700; letter-spacing: 0.04em;
  background: var(--bg3); border: 1px solid var(--border);
  color: var(--muted); transition: all 0.25s ease;
}
.cv-trust-logo:hover { border-color: var(--acc-str); color: var(--accent); }

/* ══════════════════════════════════════════
   SHARED SECTION
══════════════════════════════════════════ */
.cv-section { padding: 96px 0; }
.cv-sec-head { margin-bottom: 56px; }
.cv-sec-sub {
  font-size: 15.5px; color: var(--muted); line-height: 1.72;
  max-width: 540px; margin-bottom: 40px;
}

/* ══════════════════════════════════════════
   FEATURES
══════════════════════════════════════════ */
.cv-feat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 18px;
}
.cv-feat-card {
  background: var(--bg2); border: 1px solid var(--border);
  border-radius: 18px; padding: 32px 28px;
  transition: all 0.35s cubic-bezier(0.22,1,0.36,1);
  position: relative; overflow: hidden;
}
.cv-feat-card::after {
  content: ''; position: absolute; inset: 0; border-radius: 18px;
  background: linear-gradient(135deg, var(--acc-dim), transparent 60%);
  opacity: 0; transition: opacity 0.35s ease;
}
.cv-feat-card:hover { border-color: var(--acc-str); transform: translateY(-5px); box-shadow: 0 20px 44px ${dark ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.09)'}; }
.cv-feat-card:hover::after { opacity: 1; }
.cv-feat-ico {
  width: 46px; height: 46px; border-radius: 12px;
  background: var(--acc-dim); border: 1px solid var(--acc-str);
  display: flex; align-items: center; justify-content: center;
  color: var(--accent); margin-bottom: 20px;
  position: relative; z-index: 1;
}
.cv-feat-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.2rem; font-weight: 700; color: var(--text);
  margin-bottom: 11px; position: relative; z-index: 1;
}
.cv-feat-desc { font-size: 14px; color: var(--muted); line-height: 1.72; position: relative; z-index: 1; }

/* ══════════════════════════════════════════
   METRICS BAND
══════════════════════════════════════════ */
.cv-metrics-band {
  background: var(--bg3);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  padding: 48px 0;
}
.cv-metric { text-align: center; padding: 8px; }
.cv-metric-n {
  font-family: 'Playfair Display', serif;
  font-size: 2.6rem; font-weight: 900; color: var(--accent);
  margin-bottom: 8px; line-height: 1;
}
.cv-metric-l { font-size: 12.5px; color: var(--muted); font-weight: 500; }

/* ══════════════════════════════════════════
   SHOWCASE
══════════════════════════════════════════ */
.cv-showcase-sec { background: var(--bg2); }
.cv-tpl-stack { position: relative; height: 380px; }
.cv-tpl {
  position: absolute; border-radius: 15px;
  border: 1px solid var(--border2);
  background: var(--bg3); padding: 22px;
  box-shadow: var(--shadow);
}
.cv-tpl-c { inset: 24px 0 0 48px; transform: rotate(5deg);  opacity: ${dark ? '0.3' : '0.4'}; }
.cv-tpl-b { inset: 12px 24px 0 24px; transform: rotate(2.5deg); opacity: ${dark ? '0.6' : '0.7'}; }
.cv-tpl-a { inset: 0 48px 0 0; transform: rotate(-1deg); z-index: 2; background: var(--bg2); }
.cv-tpl-stripe {
  height: 38px; border-radius: 8px; margin-bottom: 18px;
  background: linear-gradient(90deg, var(--accent), ${dark ? '#3a5580' : '#2a4060'});
  opacity: 0.85;
}
.cv-tpl-line {
  height: 9px; border-radius: 3px; margin-bottom: 9px;
  background: ${dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'};
}
.cv-tpl-tag {
  margin-top: 16px; display: inline-block;
  padding: 4px 12px; border-radius: 100px; font-size: 11px; font-weight: 700;
  background: var(--acc-dim); border: 1px solid var(--acc-str); color: var(--accent);
}

.cv-checklist { list-style: none; margin-bottom: 32px; }
.cv-checklist li { display: flex; align-items: center; gap: 10px; font-size: 14.5px; color: var(--muted); margin-bottom: 13px; }
.cv-checklist li svg { color: var(--accent); flex-shrink: 0; }

/* ══════════════════════════════════════════
   PROCESS
══════════════════════════════════════════ */
.cv-process-sec { background: var(--bg); }
.cv-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 20px; }
.cv-step {
  background: var(--bg2); border: 1px solid var(--border);
  border-radius: 18px; padding: 28px 24px;
  transition: all 0.35s ease;
}
.cv-step:hover { border-color: var(--acc-str); transform: translateY(-4px); box-shadow: var(--shadow2); }
.cv-step-num {
  font-family: 'Playfair Display', serif;
  font-size: 2.8rem; font-weight: 900; color: var(--acc-dim);
  line-height: 1; margin-bottom: 16px;
  /* make num visible even on light - use border colour instead of dim */
  color: ${dark ? 'rgba(91,127,166,0.25)' : 'rgba(63,100,145,0.18)'};
  text-shadow: none;
}
.cv-step-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.08rem; font-weight: 700; color: var(--text); margin-bottom: 10px;
}
.cv-step-desc { font-size: 13px; color: var(--muted); line-height: 1.72; }

/* ══════════════════════════════════════════
   TESTIMONIALS
══════════════════════════════════════════ */
.cv-testi-sec { background: var(--bg2); }
.cv-testi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 18px; }
.cv-testi {
  background: var(--bg3); border: 1px solid var(--border);
  border-radius: 18px; padding: 30px 26px;
  display: flex; flex-direction: column; gap: 18px;
  transition: all 0.35s ease;
}
.cv-testi:hover { border-color: var(--acc-str); transform: translateY(-4px); box-shadow: var(--shadow2); }
.cv-testi-stars { color: ${dark ? '#c9a84c' : '#b8922e'}; font-size: 15px; letter-spacing: 2px; }
.cv-testi-q { font-size: 14.5px; color: var(--text); line-height: 1.72; flex: 1; font-style: italic; }
.cv-testi-meta { display: flex; align-items: center; gap: 12px; }
.cv-testi-avi {
  width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent), ${dark ? '#2a3d5a' : '#1e2d44'});
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; color: #fff;
}
.cv-testi-name { font-size: 13.5px; font-weight: 700; color: var(--text); }
.cv-testi-role { font-size: 12px; color: var(--muted2); }

/* ══════════════════════════════════════════
   FINAL CTA
══════════════════════════════════════════ */
.cv-cta {
  position: relative; padding: 120px 0; overflow: hidden;
  background: var(--bg);
  border-top: 1px solid var(--border);
}
.cv-cta-blob {
  position: absolute; border-radius: 50%;
  filter: blur(110px); opacity: ${dark ? '0.28' : '0.15'};
}
.cv-cta-blob-a { width: 520px; height: 520px; background: radial-gradient(circle, var(--accent), transparent); top: -200px; left: -100px; }
.cv-cta-blob-b { width: 380px; height: 380px; background: radial-gradient(circle, ${dark ? 'rgba(120,160,210,0.5)' : 'rgba(80,120,180,0.4)'}, transparent); bottom: -120px; right: -60px; }

.cv-cta-inner { position: relative; z-index: 1; text-align: center; }
.cv-cta-h {
  font-family: 'Playfair Display', serif;
  font-size: clamp(2.2rem, 4.5vw, 3.4rem); font-weight: 900;
  line-height: 1.12; color: var(--text); margin-bottom: 20px;
  letter-spacing: -0.02em;
}
.cv-cta-h em { font-style: italic; color: var(--accent); }
.cv-cta-sub { font-size: 16.5px; color: var(--muted); margin-bottom: 40px; }
.cv-cta-btns { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-bottom: 36px; }
.cv-cta-chips { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.cv-cta-chip {
  padding: 7px 16px; border-radius: 100px; font-size: 12.5px;
  background: var(--bg2); border: 1px solid var(--border2); color: var(--muted);
  font-weight: 500;
}

/* ── responsive ── */
@media (max-width: 900px) {
  .cv-fc-top, .cv-fc-left, .cv-fc-bot { display: none; }
  .cv-mock { width: 100%; }
}
@media (max-width: 640px) {
  .cv-stats { flex-direction: column; width: 100%; border-radius: 16px; }
  .cv-stat { border-right: none; border-bottom: 1px solid var(--border); }
  .cv-stat:last-child { border-bottom: none; }
  .cv-trust-inner { flex-direction: column; align-items: flex-start; }
  .cv-theme-btn { top: 12px; right: 12px; }
  .cv-tpl-stack { height: 260px; }
}
`;
