import React, { useState, useEffect, useCallback } from 'react';

const AMPS_MINT = "FmLUAhn4DrSubT7QYbdXBj6bjJ6nLpbqyncnqvTVpump";
const TOTAL_SUPPLY = 1_000_000_000;

const RPC_ENDPOINTS = [
  "https://api.mainnet-beta.solana.com",
  "https://rpc.ankr.com/solana",
  "https://solana-rpc.publicnode.com",
];

const CSS = `
.dashboard-root {
  --neon-green:#39FF14;--neon-green-dim:#2ae500;--neon-green-glow:transparent;--neon-green-border:rgba(57,255,20,0.2);
  --amber:#FF9500;--obsidian:#0E0E0E;--panel:#131313;--panel2:#1A1A1A;
  --border:rgba(255,255,255,0.08);--text:#E5E2E1;--muted:#71717A;
  --danger:#FF3B30;--success:#32D74B;--blue:#60a5fa;--violet:#a78bfa;
  background:var(--obsidian);
  color:var(--text);
  font-family: 'Inter', sans-serif;
  position:relative;
  border-radius: 12px;
  overflow: hidden;
}
.z{position:relative;z-index:2;}
.logo{font-family:'Inter';font-weight:900;font-size:24px;letter-spacing:-0.02em;color:var(--neon-green);display:flex;align-items:center;gap:10px;text-transform:uppercase;}
.logo-sub{font-size:10px;font-weight:700;letter-spacing:1px;color:var(--muted);text-transform:uppercase;}
.pill{font-size:10px;font-weight:800;letter-spacing:0.5px;padding:4px 10px;border-radius:4px;text-transform:uppercase;}
.pill-g{background:rgba(57,255,20,0.1);color:var(--neon-green);border:1px solid var(--neon-green-border);}
.pill-m{color:var(--muted);border:1px solid var(--border);}
.hero{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--border);border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-bottom:28px;}
.hcell{background:var(--panel);padding:28px 28px;position:relative;transition:background .2s;}
.hcell:hover{background:#1A1A1A;}
.hlabel{font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--muted);margin-bottom:10px;}
.hval{font-size:32px;font-weight:900;color:var(--neon-green);letter-spacing:-0.02em;line-height:1;}
.hval.w{color:#fff;}
.hsub{font-size:10px;color:var(--muted);margin-top:5px;}
.panel{background:var(--panel);border:1px solid var(--border);border-radius:8px;margin-bottom:16px;overflow:hidden;}
.phdr{display:flex;align-items:center;justify-content:space-between;padding:16px 22px;border-bottom:1px solid var(--border);cursor:pointer;user-select:none;transition:background .15s;}
.phdr:hover{background:var(--panel2);}
.ptitle{display:flex;align-items:center;gap:9px;font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--text);}
.pdot{width:6px;height:6px;border-radius:50%;background:var(--neon-green);}
.ptog{font-size:18px;font-weight:900;color:var(--neon-green);line-height:1;}
.pbody{padding:22px;}
.sg{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;}
.sb{flex:1;min-width:120px;background:var(--panel2);border:1px solid var(--border);border-radius:6px;padding:14px 16px;position:relative;overflow:hidden;}
.sb::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--neon-green);opacity:.2;}
.sb.a::before{opacity:1;}
.sb.bl::before{background:var(--blue);}
.sb.vi::before{background:var(--violet);}
.sb.am::before{background:var(--amber);}
.sl{font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--muted);margin-bottom:6px;}
.sv{font-size:16px;font-weight:700;color:#fff;line-height:1;}
.sv.g{color:var(--neon-green);}
.sv.bl{color:var(--blue);}
.sv.vi{color:var(--violet);}
.sv.am{color:var(--amber);}
.ss{font-size:10px;color:var(--muted);margin-top:4px;}
.lbl{font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--muted);margin-bottom:7px;display:block;}
.inp{width:100%;background:var(--obsidian);border:1px solid var(--border);border-radius:6px;padding:11px 13px;color:#fff;font-size:13px;outline:none;transition:border-color .2s;}
.inp:focus{border-color:var(--neon-green-dim);}
.inp.gi{border-color:var(--neon-green-dim);color:var(--neon-green);}
.inp.gi:focus{border-color:var(--neon-green);}
.hint{font-size:10px;color:var(--muted);margin-top:4px;line-height:1.6;}
.btn{font-weight:800;font-size:12px;letter-spacing:1px;text-transform:uppercase;border:none;border-radius:6px;cursor:pointer;padding:12px 20px;transition:all .15s;}
.btn-g{background:var(--neon-green);color:#06060A;}
.btn-g:hover{background:#2ae500;}
.btn-g:disabled{opacity:.35;cursor:not-allowed;}
.btn-ghost{background:var(--panel2);color:var(--muted);border:1px solid var(--border);}
.btn-ghost:hover{border-color:var(--neon-green-dim);color:var(--text);}
.btn-del{background:transparent;color:var(--danger);border:1px solid #FF3B3020;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;cursor:pointer;border-radius:4px;padding:7px 12px;}
.tbl{width:100%;border-collapse:collapse;}
.tbl th{font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:var(--muted);padding:12px 14px;text-align:left;border-bottom:1px solid var(--border);}
.tbl td{padding:12px 14px;border-bottom:1px solid #1A1A1A;font-size:12px;color:var(--muted);}
.tbl tr:hover td{background:var(--panel2);}
.tbl tr.ar td{color:var(--text);}
.tbl tr.ar:hover td{background:rgba(57,255,20,0.03);}
.err{background:#FF3B3010;border:1px solid #FF3B3025;border-radius:4px;padding:10px 14px;font-size:12px;color:var(--danger);margin-bottom:10px;}
.info{background:rgba(57,255,20,0.05);border:1px solid var(--neon-green-border);border-radius:4px;padding:12px 16px;font-size:11px;color:var(--neon-green-dim);margin-top:14px;line-height:1.8;}
.wbar{display:flex;align-items:center;gap:14px;background:var(--panel2);border:1px solid var(--neon-green-border);border-radius:4px;padding:12px 16px;margin-bottom:14px;}
.wdot{width:8px;height:8px;border-radius:50%;background:var(--success);flex-shrink:0;}
.waddr{font-size:12px;color:var(--neon-green);flex:1;font-weight:600;}
.wsub{font-size:10px;color:var(--muted);}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}
.chip{background:var(--obsidian);border:1px solid var(--neon-green-border);border-radius:4px;padding:4px 10px;font-size:11px;color:var(--neon-green);display:flex;align-items:center;gap:7px;}
.chip-d{color:var(--muted);font-size:10px;}
.art-body{background:var(--panel2);border-top:1px solid var(--border);padding:26px 28px;}
.art-body h2{font-weight:900;font-size:24px;letter-spacing:-0.02em;color:var(--neon-green);margin-bottom:14px;text-transform:uppercase;}
.art-body p{font-size:12px;line-height:1.8;color:var(--muted);margin-bottom:12px;}
.art-body strong{color:var(--text);}
.fbox{background:var(--obsidian);border:1px solid var(--neon-green-border);border-left:4px solid var(--neon-green);padding:14px 20px;font-size:12px;color:var(--neon-green);border-radius:0 4px 4px 0;margin-top:14px;line-height:1.8;}
.prog-bg { width: 100%; height: 4px; background: var(--panel2); border-radius: 2px; overflow: hidden; margin-top: 10px; }
.prog-bar { height: 100%; background: var(--neon-green); width: 0%; transition: width 0.2s ease; }
.eligibility-warning { background: rgba(255, 149, 0, 0.1); border: 1px solid var(--amber); color: var(--amber); padding: 12px; border-radius: 6px; font-size: 12px; margin-bottom: 16px; }
@keyframes spin{to{transform:rotate(360deg);}}
.spin{display:inline-block;animation:spin .8s linear infinite;}
@keyframes fu{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
.fu{animation:fu .35s ease both;}
@media(max-width:640px){.hero{grid-template-columns:1fr;}.row2{grid-template-columns:1fr;}}
`;

function shortAddr(a: string) { return a ? a.slice(0, 5) + "…" + a.slice(-4) : ""; }

async function tryRPC(body: any) {
  for (const ep of RPC_ENDPOINTS) {
    try {
      const r = await fetch(ep, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, ...body }) });
      const j = await r.json();
      if (j.error) throw new Error(j.error.message);
      return j.result;
    } catch (_) {}
  }
  throw new Error("All RPC endpoints failed — try again shortly.");
}

async function fetchWallet(addr: string) {
  const [lamps, tkns] = await Promise.all([
    tryRPC({ method: "getBalance", params: [addr, { commitment: "confirmed" }] }),
    tryRPC({ method: "getTokenAccountsByOwner", params: [addr, { mint: AMPS_MINT }, { encoding: "jsonParsed", commitment: "confirmed" }] }),
  ]);
  const sol = (lamps?.value ?? 0) / 1e9;
  let amps = 0;
  for (const acc of tkns?.value ?? []) {
    const info = acc.account?.data?.parsed?.info;
    if (!info) continue;
    const amt = Number(info.tokenAmount?.uiAmount ?? 0);
    amps += amt;
  }
  return { sol, amps };
}

function PanelWrap({ title, skey, dot, defaultOpen = true, children, extra }: any) {
  const stored = localStorage.getItem("amps3_" + skey);
  const [open, setOpen] = useState(stored !== null ? stored === "1" : defaultOpen);
  const toggle = () => { const n = !open; setOpen(n); localStorage.setItem("amps3_" + skey, n ? "1" : "0"); };
  const dotStyle = dot && dot !== "gold" ? { background: dot === "bl" ? "var(--blue)" : dot === "vi" ? "var(--violet)" : dot === "am" ? "var(--amber)" : "var(--neon-green)" } : {};
  return (
    <div className="panel fu">
      <div className="phdr" onClick={toggle}>
        <div className="ptitle"><div className="pdot" style={dotStyle} />{title}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>{extra}<div className="ptog">{open ? "−" : "+"}</div></div>
      </div>
      {open && <div className="pbody">{children}</div>}
    </div>
  );
}

function Stat({ label, value, sub, v = "a" }: any) {
  const cls = v === "a" ? "g" : v === "bl" ? "bl" : v === "vi" ? "vi" : v === "am" ? "am" : "";
  return (
    <div className={`sb ${v}`}>
      <div className="sl">{label}</div>
      <div className={`sv ${cls}`}>{value}</div>
      {sub && <div className="ss">{sub}</div>}
    </div>
  );
}

export default function PayoutCalculator() {
  const [wInput, setWInput] = useState(() => localStorage.getItem("amps_wallet") || "");
  const [wAddr, setWAddr] = useState(() => localStorage.getItem("amps_wallet") || "");
  const [wData, setWData] = useState<any>(null);
  const [wLoading, setWLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [wErr, setWErr] = useState("");
  const [solUSD, setSolUSD] = useState(140);
  const [fees, setFees] = useState(() => parseFloat(localStorage.getItem("amps_fees") || "70"));
  const [override, setOverride] = useState("");
  const [weekPays, setWeekPays] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem("amps_week") || "[]"); } catch { return []; } });
  const [payInput, setPayInput] = useState("");
  const [artOpen, setArtOpen] = useState(() => localStorage.getItem("amps_art") !== "0");

  useEffect(() => {
    fetch("https://api.jup.ag/price/v2?ids=So11111111111111111111111111111111111111112")
      .then(r => r.json()).then(d => { const p = d?.data?.["So11111111111111111111111111111111111111112"]?.price; if (p) setSolUSD(Number(p)); }).catch(() => {});
  }, []);

  const doFetch = useCallback(async (addr: string) => {
    addr = addr.trim(); if (!addr) return;
    setWLoading(true); setWErr(""); setProgress(10);
    
    const intv = setInterval(() => {
      setProgress(p => p < 90 ? p + Math.random() * 15 : p);
    }, 300);

    try {
      const data = await fetchWallet(addr);
      setProgress(100);
      setTimeout(() => {
        setWData(data); setWAddr(addr); localStorage.setItem("amps_wallet", addr);
        setWLoading(false);
      }, 400);
    } catch (e: any) { 
      setWErr(e.message); 
      setWLoading(false); 
      setProgress(0);
    } finally {
      clearInterval(intv);
    }
  }, []);

  useEffect(() => { const s = localStorage.getItem("amps_wallet"); if (s) doFetch(s); }, [doFetch]);

  const saveFees = (v: number) => { setFees(v); localStorage.setItem("amps_fees", v.toString()); };
  const addPay = () => { const v = parseFloat(payInput); if (isNaN(v)) return; const n = [...weekPays, v]; setWeekPays(n); localStorage.setItem("amps_week", JSON.stringify(n)); setPayInput(""); };
  const clearWeek = () => { setWeekPays([]); localStorage.removeItem("amps_week"); };

  const amps = override !== "" ? parseFloat(override) || 0 : (wData?.amps || 0);
  const share = amps / TOTAL_SUPPLY;
  const isEligible = share >= 0.0005; // 0.05%
  const pool = fees * 0.5;
  const wkly = isEligible ? share * pool : 0;
  const daily = wkly / 7;
  const wkTotal = weekPays.reduce((s, p) => s + p, 0);
  const wkDays = weekPays.length;
  const wkAvg = wkDays > 0 ? wkTotal / wkDays : daily;
  const wkExp = wkAvg * 5;
  const f = (sol: number, decimals = 4) => sol.toFixed(decimals) + " SOL";
  const u = (sol: number) => "$" + (sol * solUSD).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="dashboard-root p-4 md:p-8">
      <style>{CSS}</style>
      <div className="z">
        {/* HERO */}
        {!isEligible && amps > 0 && (
          <div className="eligibility-warning fu">
            <strong>Not Eligible for RevShare:</strong> You hold {amps.toLocaleString()} AMPS ({(share * 100).toFixed(4)}%). You need at least 500,000 AMPS (0.05% of supply) to receive revenue share.
          </div>
        )}
        <div className="hero fu">
          <div className="hcell">
            <div className="hlabel">Your AMPS Holdings</div>
            <div className="hval">{amps >= 1e6 ? (amps / 1e6).toFixed(2) + "M" : amps >= 1e3 ? (amps / 1e3).toFixed(1) + "K" : amps.toLocaleString()}</div>
            <div className="hsub">{((amps / TOTAL_SUPPLY) * 100).toFixed(5)}% of total supply</div>
          </div>
          <div className="hcell">
            <div className="hlabel">Weekly Payout Est.</div>
            <div className="hval">{wkly.toFixed(4)}</div>
            <div className="hsub">{u(wkly)} · {pool.toFixed(2)} SOL rev pool</div>
          </div>
          <div className="hcell">
            <div className="hlabel">Annual Projection</div>
            <div className="hval w">{(wkly * 52).toFixed(2)}</div>
            <div className="hsub">{u(wkly * 52)} if fees hold constant</div>
          </div>
        </div>

        {/* RESEARCH */}
        <div className="panel fu">
          <div className="phdr" onClick={() => { const n = !artOpen; setArtOpen(n); localStorage.setItem("amps_art", n ? "1" : "0"); }}>
            <div className="ptitle"><div className="pdot" />AMPS Research Brief</div>
            <div className="ptog">{artOpen ? "−" : "+"}</div>
          </div>
          {artOpen && (
            <div className="art-body">
              <h2>Amplified Bot — Revenue Share Model <span className="text-xs text-danger font-normal">(Not Investment Advice / Do Your Own Research)</span></h2>
              <p><strong>What is AMPS?</strong> Amplified Bot is a Solana-native trading tool that lets you amplify position size up to 5x while capping your downside to fixed collateral. Put in 0.2 SOL → control 1 SOL of exposure → max loss stays 0.2.</p>
              <p><strong>Revenue Share:</strong> 50% of all protocol fees flow weekly to $AMPS holders, proportional to share of the 1,000,000,000 total supply. More protocol volume → larger pool → bigger payouts.</p>
              <p><strong>Using this dashboard:</strong> Connect your wallet to auto-detect your AMPS and all SPL token balances. Adjust weekly fee volume to model scenarios. Use the Override field to simulate any position size. Log daily payouts to track your running weekly total. Wallet is remembered across sessions.</p>
              <div className="fbox">
                Weekly Payout = (Your AMPS ÷ 1,000,000,000) × (Total Weekly SOL Fees × 0.50)<br/>
                Your current share: {((amps / TOTAL_SUPPLY) * 100).toFixed(6)}% → {f(wkly)} / week
              </div>
            </div>
          )}
        </div>

        {/* WALLET */}
        <PanelWrap title="Wallet & Portfolio" skey="wallet">
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input className="inp" value={wInput} onChange={e => setWInput(e.target.value)} onKeyDown={e => e.key === "Enter" && doFetch(wInput)} placeholder="Solana wallet address…" />
            <button className="btn btn-g" onClick={() => doFetch(wInput)} disabled={wLoading || !wInput}>
              {wLoading ? <span className="spin">⟳</span> : "Fetch"}
            </button>
          </div>
          {wLoading && (
            <div className="prog-bg">
              <div className="prog-bar" style={{ width: `${progress}%` }} />
            </div>
          )}
          {wErr && <div className="err" style={{ marginTop: 14 }}>⚠ {wErr}</div>}
          {wAddr && !wLoading && (
            <div className="wbar" style={{ marginTop: 14 }}>
              <div className="wdot" />
              <div><div className="waddr">{wAddr}</div><div className="wsub">Saved — auto-loads next visit</div></div>
            </div>
          )}
          {wData && !wLoading && (
            <>
              <div className="sg">
                <Stat label="SOL Balance" value={wData.sol.toFixed(4) + " SOL"} sub={u(wData.sol)} v="a" />
                <Stat label="AMPS Balance" value={wData.amps.toLocaleString()} sub={((wData.amps / TOTAL_SUPPLY) * 100).toFixed(5) + "% supply"} v="a" />
              </div>
            </>
          )}
        </PanelWrap>

        {/* INPUTS */}
        <PanelWrap title="Model Inputs" skey="inputs">
          <div className="row2">
            <div>
              <label className="lbl">Weekly Protocol Fees (SOL)</label>
              <input className="inp" type="number" value={fees} onChange={e => saveFees(parseFloat(e.target.value) || 0)} />
              <div className="hint">Rev-share pool → {pool.toFixed(2)} SOL · {u(pool)}</div>
            </div>
            <div>
              <label className="lbl">AMPS Override — What If?</label>
              <input className="inp gi" type="number" value={override} placeholder={wData ? wData.amps.toLocaleString() : "e.g. 5000000"} onChange={e => setOverride(e.target.value)} />
              <div className="hint" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {override !== "" ? `Override: ${parseFloat(override).toLocaleString()} AMPS` : "Blank = use wallet balance"}
                {override !== "" && <button className="btn-del" onClick={() => setOverride("")} style={{ padding: "2px 7px", fontSize: 8 }}>reset</button>}
              </div>
            </div>
          </div>
        </PanelWrap>

        {/* THIS WEEK */}
        <PanelWrap title="This Week — Running Total" skey="week">
          <div className="sg">
            <Stat label="Running Total" value={f(wkTotal)} sub={u(wkTotal)} v="a" />
            <Stat label="Days Logged" value={`${wkDays} / 7`} v="" />
            <Stat label="Avg / Day (this week)" value={wkDays > 0 ? f(wkAvg) : "—"} sub={wkDays > 0 ? u(wkAvg) : "log below"} v="" />
            <Stat label="Expected Week (avg×5)" value={f(wkExp)} sub={u(wkExp)} v="a" />
          </div>
          <label className="lbl">Log Today's Payout Received</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="inp" type="number" value={payInput} onChange={e => setPayInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addPay()} placeholder="0.0000 SOL" style={{ maxWidth: 200 }} />
            <button className="btn btn-g" onClick={addPay}>+ Add</button>
            {weekPays.length > 0 && <button className="btn-del" onClick={clearWeek}>Clear Week</button>}
          </div>
          {weekPays.length > 0 && (
            <div className="chips">
              {weekPays.map((p, i) => <div className="chip" key={i}><span className="chip-d">Day {i + 1}</span>{p.toFixed(4)} SOL</div>)}
            </div>
          )}
        </PanelWrap>

        {/* LAST WEEK */}
        <PanelWrap title="Last Week" skey="lw" dot="bl">
          <div className="sg">
            <Stat label={wkTotal > 0 ? "You made last week" : "You would have made"} value={f(wkly)} sub={u(wkly) + " at current fee rate"} v="bl" />
            <Stat label="Per Day (÷ 7)" value={f(daily)} sub={u(daily)} v="" />
          </div>
          <div className="info">
            {wkTotal > 0 ? "✓ Payouts logged this week. Last week projected from current AMPS share × current fee volume." : "No payouts logged yet. This shows what you would have earned at today's fee rate. Use the 'This Week' panel above to track actuals."}
          </div>
        </PanelWrap>

        {/* PROJECTIONS */}
        <PanelWrap title="Future Projections" skey="proj" dot="vi">
          <div className="text-xs text-danger mb-4">(Not Investment Advice / Do Your Own Research)</div>
          <div className="sg">
            <Stat label="3 Months" value={f(wkly * 4.33 * 3)} sub={u(wkly * 4.33 * 3)} v="vi" />
            <Stat label="6 Months" value={f(wkly * 4.33 * 6)} sub={u(wkly * 4.33 * 6)} v="vi" />
            <Stat label="12 Months" value={f(wkly * 52)} sub={u(wkly * 52)} v="vi" />
          </div>
          <div className="info">Assumes constant fee volume of {fees} SOL/week. Adjust "Weekly Fees" input to model different protocol volume scenarios.</div>
        </PanelWrap>

        {/* HELD */}
        <PanelWrap title="What If You Had Held?" skey="held" dot="am">
          <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 14, lineHeight: 2 }}>
            Current position: {amps.toLocaleString()} AMPS · at this fee rate continuously:
          </div>
          <div className="sg">
            <Stat label="Past 1 Month" value={f(wkly * 4.33)} sub={u(wkly * 4.33)} v="am" />
            <Stat label="Past 3 Months" value={f(wkly * 4.33 * 3)} sub={u(wkly * 4.33 * 3)} v="am" />
            <Stat label="Past 6 Months" value={f(wkly * 4.33 * 6)} sub={u(wkly * 4.33 * 6)} v="am" />
          </div>
          <div className="info">Uses current fee volume as a constant proxy. Actual historical payouts vary with protocol trading volume.</div>
        </PanelWrap>
      </div>
    </div>
  );
}
