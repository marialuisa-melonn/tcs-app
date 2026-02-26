"use client";

import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

const VARIABLES = [
  // ESTRATÉGICO (sin: Madurez digital, Frecuencia cambios catálogo)
  { id: "b2b_opp",        label: "Posibilidad de nuevos negocios B2B",       dim: "Estratégico",     share: 0.09, kam: 1.0, kaa: 0.0, scales: ["No hay", "B2B básico", "B2B sencillo", "B2B complejo"],               hint: "Abrir un B2B requiere mapeo, reuniones, propuesta comercial y coordinación con Comercial." },
  { id: "growth",         label: "Proyección de crecimiento",                 dim: "Estratégico",     share: 0.07, kam: 0.8, kaa: 0.2, scales: ["Flat", "5–10%", "10–15%", ">20%"],                                    hint: "Seller en crecimiento exige forecast más activo, análisis YoY/MoM y activación de palancas." },
  { id: "forecast_vol",   label: "Volatilidad del forecast",                  dim: "Estratégico",     share: 0.07, kam: 1.0, kaa: 0.0, scales: ["Cero", "Muy estándar", "Algunos ajustes", "Siempre ajustes"],         hint: "Forecast inestable exige revisiones frecuentes y análisis de MAPE." },
  { id: "meeting_freq",   label: "Periodicidad de reuniones",                 dim: "Estratégico",     share: 0.08, kam: 0.9, kaa: 0.1, scales: ["Ninguna", "1 al mes", "2–4 al mes", ">4 al mes"],                     hint: "Reuniones adicionales a las estándar que el seller exige." },
  { id: "favors",         label: "Solicitud de favores / excepciones",        dim: "Estratégico",     share: 0.08, kam: 0.7, kaa: 0.3, scales: ["Ninguno", "<2 al mes", "3–7 al mes", ">8 al mes"],                    hint: "Excepciones en tarifas o procesos que requieren negociación interna." },
  { id: "custom_reports", label: "Solicitud de reportes personalizados",      dim: "Estratégico",     share: 0.06, kam: 0.3, kaa: 0.7, scales: ["Ninguna", "1 al mes", "2 al mes", ">2 al mes"],                       hint: "Reportes fuera del estándar que requieren querys y validación." },
  { id: "billing_review", label: "Revisión de facturación",                   dim: "Estratégico",     share: 0.06, kam: 0.8, kaa: 0.2, scales: ["Nunca", "A veces", "Mensual fácil", "Mensual compleja"],              hint: "Revisión proactiva/reactiva de atribuciones." },
  { id: "efficiencies",   label: "Posibilidad de encontrar eficiencias",      dim: "Estratégico",     share: 0.05, kam: 0.3, kaa: 0.7, scales: ["Cero", "Pocas", "Normal", "Muchas"],                                  hint: "Oportunidades de mejora de margen: análisis, plan de acción, ejecución." },
  { id: "product_break",  label: "Necesidad de romper de producto",           dim: "Estratégico",     share: 0.07, kam: 1.0, kaa: 0.0, scales: ["Ninguna", "Esporádico", "Rompe de forma", "Rompe de fondo"],          hint: "Coordinar con Producto y Ops para resolver limitaciones estructurales." },
  { id: "team_size",      label: "Tamaño del equipo del seller",              dim: "Estratégico",     share: 0.05, kam: 0.8, kaa: 0.2, scales: ["N/A", "1–2 personas", "2–4 personas", ">4 personas"],                 hint: "Más interlocutores = más coordinación y gestión de expectativas." },
  { id: "corporate",      label: "¿Son corporativos?",                        dim: "Estratégico",     share: 0.05, kam: 0.8, kaa: 0.2, scales: ["Cero", "Muy poco", "Parcial", "Muy"],                                 hint: "Procesos formales, contratos complejos, múltiples aprobadores." },
  // OPERATIVO (sin: Volumen de órdenes, Frecuencia novedades alistamiento)
  { id: "b2b_size",        label: "Tamaño de su B2B (% del total GMV)",      dim: "Operativo",       share: 0.08, kam: 0.4, kaa: 0.6, scales: ["No tiene", "<30%", "30–70%", ">80%"],                                  hint: "B2B grande operado manual implica mucho tiempo de seguimiento." },
  { id: "critical_issues", label: "Chicharrones críticos / mes",              dim: "Operativo",       share: 0.07, kam: 0.5, kaa: 0.5, scales: ["Nunca", "1–2 al mes", "2–4 al mes", ">4 al mes"],                     hint: "Incidencias urgentes que interrumpen la operación." },
  { id: "inbound_disorder",label: "Desorden del inventario para inbound",     dim: "Operativo",       share: 0.06, kam: 0.1, kaa: 0.9, scales: ["Perfecto", "Muy ordenado", "Normal", "Muy desordenado"],              hint: "Inventario desordenado genera tiempo de gestión y ajustes." },
  { id: "cash_on_delivery",label: "¿Tiene contra entrega?",                   dim: "Operativo",       share: 0.06, kam: 0.1, kaa: 0.9, scales: ["No", "Muy baja", "No demandante", "Muy demandante"],                  hint: "Contra entrega genera mayor tasa de fallas y seguimiento." },
  { id: "tickets_pct",     label: "% tickets / orden",                        dim: "Operativo",       share: 0.03, kam: 0.1, kaa: 0.9, scales: ["0%", "<1%", "1–3%", ">3%"],                                           hint: "Volumen de Seller Support a analizar." },
  { id: "failed_deliveries",label: "% entregas fallidas",                     dim: "Operativo",       share: 0.05, kam: 0.0, kaa: 1.0, scales: ["0%", "<1.5%", "1.5–3%", ">3%"],                                       hint: "Fallas de entrega generan reoperación y gestión de devoluciones." },
  { id: "incidents_pct",   label: "% incidencias / orden",                    dim: "Operativo",       share: 0.03, kam: 0.1, kaa: 0.9, scales: ["0%", "<5%", "5–10%", ">10%"],                                         hint: "Incidencias recurrentes requieren análisis y planes de acción." },
  { id: "sinister_pct",    label: "% siniestros / órdenes",                   dim: "Operativo",       share: 0.03, kam: 0.1, kaa: 0.9, scales: ["0%", "Pocos", "Normal", "Muchos"],                                    hint: "Siniestros exigen coordinación con operaciones." },
  { id: "packaging",       label: "Complejidad del empaque",                  dim: "Operativo",       share: 0.03, kam: 0.1, kaa: 0.9, scales: ["Cero", "Sencillo", "Normal", "Complejo"],                             hint: "Empaques complejos generan tiempo en configuración." },
  { id: "manual_ops",      label: "Operaciones manuales (Chinomatic)",        dim: "Operativo",       share: 0.04, kam: 0.0, kaa: 1.0, scales: ["Nunca", "Esporádica", "Recurrente no demand.", "Recurrente y demand."],hint: "Carga manual de órdenes internacionales u operaciones no sistematizadas." },
  { id: "returns_issues",  label: "Inconsistencias en devoluciones",          dim: "Operativo",       share: 0.03, kam: 0.0, kaa: 1.0, scales: ["Cero", "Esporádico", "Recurrente no demand.", "Recurrente y demand."], hint: "Devoluciones mal procesadas requieren investigación." },
  { id: "dashboards",      label: "Seguimiento indicadores (Dashboards)",     dim: "Operativo",       share: 0.03, kam: 0.1, kaa: 0.9, scales: ["Cero", "1 dash para todo", "Máx 3 dash", ">3 / sin dash"],            hint: "Indicadores sin dashboard estándar requieren querys manuales." },
  // RELACIONAMIENTO
  { id: "anxiety",         label: "Ansiedad del seller (Subjetivo)",          dim: "Relacionamiento", share: 0.07, kam: 0.9, kaa: 0.1, scales: ["Cero", "A veces", "Normal", "Muy ansioso"],                           hint: "Sellers que quieren todo controlado: reuniones extra, micro-gestión." },
  { id: "whatsapp",        label: "# Contactos por WhatsApp",                 dim: "Relacionamiento", share: 0.06, kam: 0.9, kaa: 0.1, scales: ["Cero", "2–3x/semana", "Diario no 24/7", "Todo el día"],              hint: "Interrupciones frecuentes que fragmentan el tiempo." },
  { id: "response_urgency",label: "Exigencia de respuesta inmediata",         dim: "Relacionamiento", share: 0.05, kam: 0.9, kaa: 0.1, scales: ["Tolerante", "Espera <24h", "Espera <4h", "Inmediata"],               hint: "Seller que exige respuesta en minutos genera interrupciones constantes." },
  { id: "autonomy",        label: "Nivel de autonomía del seller",            dim: "Relacionamiento", share: 0.04, kam: 0.8, kaa: 0.2, scales: ["Muy autónomo", "Bastante autónomo", "Necesita guía", "Depende totalmente"], hint: "Seller que no toma decisiones solo requiere más acompañamiento." },
  { id: "team_stability",  label: "Estabilidad del equipo del seller",        dim: "Relacionamiento", share: 0.04, kam: 0.8, kaa: 0.2, scales: ["Muy estable", "Rotación baja", "Rotación media", "Alta rotación"],    hint: "Alta rotación obliga a reinducir constantemente." },
];

const DIMS = ["Estratégico", "Operativo", "Relacionamiento"];
const MELONN = "#14095B";
const DIM_META = {
  "Estratégico":     { color: "#14095B", light: "#eeeaf8", accent: "#4f3db5", icon: "📈" },
  "Operativo":       { color: "#9a3412", light: "#fff7ed", accent: "#f97316", icon: "⚙️" },
  "Relacionamiento": { color: "#6b21a8", light: "#faf5ff", accent: "#a855f7", icon: "🤝" },
};
const CAL_LABELS = ["Nulo", "Bajo", "Medio", "Alto"];
const CAL_COLORS = ["#94a3b8", "#22c55e", "#f59e0b", "#ef4444"];
const CAL_BG     = ["#f8fafc", "#f0fdf4", "#fffbeb", "#fef2f2"];
const CAL_BORDER = ["#e2e8f0", "#86efac", "#fcd34d", "#fca5a5"];

// Máximo teórico: todas las variables en 3 (Alto)
const MAX_KAM = VARIABLES.reduce((s, v) => s + 3 * v.share * v.kam, 0);
const MAX_KAA = VARIABLES.reduce((s, v) => s + 3 * v.share * v.kaa, 0);
const MAX_TOT = MAX_KAM + MAX_KAA;

function calcTCS(scores) {
  let k = 0, a = 0;
  for (const v of VARIABLES) {
    const val = scores[v.id] ?? 0;
    k += val * v.share * v.kam;
    a += val * v.share * v.kaa;
  }
  // Normalizar a 0-100
  const kamScore = (k / MAX_KAM) * 100;
  const kaaScore = (a / MAX_KAA) * 100;
  const total    = ((k + a) / MAX_TOT) * 100;
  return { kamScore, kaaScore, total };
}

// Umbrales en escala 0-100
// 🟢 Liviano: 0-33 | 🟡 Moderado: 34-66 | 🔴 Pesado: 67-100
function prof(score) {
  if (score < 34) return { label: "Liviano",  color: "#16a34a", bg: "#f0fdf4", border: "#86efac", emoji: "🟢" };
  if (score < 67) return { label: "Moderado", color: "#d97706", bg: "#fffbeb", border: "#fcd34d", emoji: "🟡" };
  return              { label: "Pesado",   color: "#dc2626", bg: "#fef2f2", border: "#fca5a5", emoji: "🔴" };
}

function Bar({ value, max, color }) {
  return (
    <div style={{ height: 4, background: "#e2e8f0", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ width: `${Math.min(value / max, 1) * 100}%`, height: "100%", background: color, borderRadius: 99, transition: "width .4s" }} />
    </div>
  );
}

function ScorePill({ label, value }) {
  const p = prof(value);
  return (
    <div style={{ flex: 1, background: p.bg, border: `1px solid ${p.border}`, borderRadius: 10, padding: "10px 12px" }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: p.color, fontFamily: "monospace", lineHeight: 1 }}>{Math.round(value)}</div>
      <div style={{ fontSize: 9, color: p.color, fontWeight: 600, marginTop: 3 }}>{p.emoji} {p.label}</div>
    </div>
  );
}

function SellerCard({ s, onEdit, onDelete }) {
  const tcs = calcTCS(s.scores);
  const filled = Object.keys(s.scores).length;
  return (
    <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0", padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12, cursor: "default", transition: "all .2s" }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 28px rgba(0,0,0,.08)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>{s.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: "#64748b", background: "#f1f5f9", padding: "1px 7px", borderRadius: 99 }}>{s.cell || "Sin célula"}</span>
            {s.country && <span style={{ fontSize: 12 }}>{COUNTRIES.find(c => c.id === s.country)?.flag}</span>}
            <span style={{ fontSize: 10, color: "#94a3b8" }}>{filled}/{VARIABLES.length} vars</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <button onClick={onEdit} style={{ padding: "5px 10px", borderRadius: 7, border: "1px solid #e2e8f0", background: "#f8fafc", fontSize: 11, color: "#475569", cursor: "pointer", fontWeight: 600 }}>✏️</button>
          <button onClick={onDelete} style={{ padding: "5px 9px", borderRadius: 7, border: "1px solid #fee2e2", background: "#fef2f2", fontSize: 11, color: "#ef4444", cursor: "pointer" }}>✕</button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <ScorePill label="KAM" value={tcs.kamScore} />
        <ScorePill label="KAA" value={tcs.kaaScore} />
        <ScorePill label="Total" value={tcs.total} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {DIMS.map(dim => {
          const dm = DIM_META[dim];
          const dv = VARIABLES.filter(v => v.dim === dim);
          const maxDim = dv.reduce((s, v) => s + 3 * v.share, 0);
          const dRaw = dv.reduce((acc, v) => acc + (s.scores[v.id] ?? 0) * v.share, 0);
          const dPct = maxDim > 0 ? (dRaw / maxDim) * 100 : 0;
          return (
            <div key={dim} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 9, fontWeight: 700, color: dm.color, width: 82, letterSpacing: "0.04em" }}>{dim.slice(0, 8).toUpperCase()}</span>
              <div style={{ flex: 1 }}><Bar value={dPct} max={100} color={dm.accent} /></div>
              <span style={{ fontSize: 9, color: "#94a3b8", fontFamily: "monospace", width: 30, textAlign: "right" }}>{Math.round(dPct)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const COUNTRIES = [
  { id: "CO", label: "Colombia", flag: "🇨🇴" },
  { id: "MX", label: "México",   flag: "🇲🇽" },
];

function EvalForm({ init, allCells, onSave, onCancel }) {
  const [name, setName]       = useState(init?.name || "");
  const [cell, setCell]       = useState(init?.cell || "");
  const [country, setCountry] = useState(init?.country || "");
  const [scores, setScores]   = useState(init?.scores || {});
  const [activeDim, setActiveDim] = useState("Estratégico");

  const tcs = calcTCS(scores);
  const kp  = prof(tcs.kamScore);
  const ap  = prof(tcs.kaaScore);
  const tp  = prof(tcs.total);

  const dimVars = VARIABLES.filter(v => v.dim === activeDim);
  const dimProg = dim => ({
    done: VARIABLES.filter(v => v.dim === dim && scores[v.id] !== undefined).length,
    total: VARIABLES.filter(v => v.dim === dim).length,
  });

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden", fontFamily: "system-ui, sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width: 210, background: "#14095B", display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto" }}>
        <div style={{ padding: "20px 14px 14px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.4)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>Seller</div>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Nombre del seller"
            style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.1)", color: "#fff", fontSize: 12, outline: "none", marginBottom: 7, boxSizing: "border-box" }} />
          <input value={cell} onChange={e => setCell(e.target.value)} placeholder="Célula" list="cells-dl"
            style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.1)", color: "#fff", fontSize: 12, outline: "none", boxSizing: "border-box", marginBottom: 7 }} />
          <datalist id="cells-dl">{allCells.map(c => <option key={c} value={c} />)}</datalist>
          <div style={{ display: "flex", gap: 6 }}>
            {COUNTRIES.map(c => (
              <button key={c.id} onClick={() => setCountry(c.id)}
                style={{ flex: 1, padding: "8px 6px", borderRadius: 8, border: `2px solid ${country === c.id ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.15)"}`, background: country === c.id ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.05)", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, transition: "all .15s" }}>
                <span style={{ fontSize: 16 }}>{c.flag}</span>
                <span style={{ fontSize: 9, fontWeight: 700, color: country === c.id ? "#fff" : "rgba(255,255,255,0.45)", letterSpacing: "0.04em" }}>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: "12px 10px", display: "flex", flexDirection: "column", gap: 5 }}>
          {DIMS.map(dim => {
            const dm = DIM_META[dim];
            const pr = dimProg(dim);
            const active = activeDim === dim;
            return (
              <button key={dim} onClick={() => setActiveDim(dim)}
                style={{ padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${active ? dm.accent + "88" : "transparent"}`, background: active ? dm.light + "22" : "transparent", cursor: "pointer", textAlign: "left", transition: "all .15s" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 13 }}>{dm.icon}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: active ? dm.accent : "#64748b" }}>{dim}</span>
                </div>
                <div style={{ marginTop: 5, height: 3, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ width: `${(pr.done / pr.total) * 100}%`, height: "100%", background: active ? dm.accent : "rgba(255,255,255,0.2)", borderRadius: 99, transition: "width .3s" }} />
                </div>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", marginTop: 3 }}>{pr.done}/{pr.total} variables</div>
              </button>
            );
          })}
        </div>

        {/* Live score */}
        <div style={{ margin: "4px 10px", background: "rgba(0,0,0,0.25)", borderRadius: 10, padding: "12px" }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.4)", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 10 }}>Score en vivo</div>
          {[{ l: "KAM", v: tcs.kamScore, p: kp }, { l: "KAA", v: tcs.kaaScore, p: ap }, { l: "Total", v: tcs.total, p: tp }].map(({ l, v, p }) => (
            <div key={l} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>{l}</span>
                <span style={{ fontSize: 12, fontWeight: 800, color: p.color, fontFamily: "monospace" }}>{Math.round(v)}</span>
              </div>
              <Bar value={v} max={100} color={p.color} />
            </div>
          ))}
        </div>

        <div style={{ padding: "8px 10px 16px", display: "flex", flexDirection: "column", gap: 6, marginTop: "auto" }}>
          <button onClick={() => { if (!name.trim()) { alert("Ingresa el nombre del seller"); return; } onSave({ name: name.trim(), cell: cell.trim(), country, scores }); }}
            style={{ padding: "10px", borderRadius: 9, background: "#fff", color: "#14095B", border: "none", cursor: "pointer", fontWeight: 800, fontSize: 13 }}>
            Guardar seller
          </button>
          <button onClick={onCancel}
            style={{ padding: "10px", borderRadius: 9, background: "transparent", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.15)", cursor: "pointer", fontSize: 12 }}>
            Cancelar
          </button>
        </div>
      </div>

      {/* Variables */}
      <div style={{ flex: 1, overflowY: "auto", background: "#f8fafc", padding: "18px 22px" }}>
        <div style={{ marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: DIM_META[activeDim].color }}>{DIM_META[activeDim].icon} {activeDim}</h3>
          <p style={{ margin: "3px 0 0", fontSize: 11, color: "#94a3b8" }}>Selecciona el nivel que mejor describe a este seller</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {dimVars.map(v => {
            const sel = scores[v.id];
            return (
              <div key={v.id} style={{ background: "#fff", borderRadius: 11, border: `1px solid ${sel !== undefined ? "#e2e8f0" : "#fde68a"}`, padding: "13px 15px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 9 }}>
                  <div style={{ flex: 1, paddingRight: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", lineHeight: 1.3 }}>{v.label}</div>
                    <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 3, lineHeight: 1.4 }}>{v.hint}</div>
                  </div>
                  <div style={{ fontSize: 9, color: "#94a3b8", background: "#f1f5f9", padding: "3px 7px", borderRadius: 99, whiteSpace: "nowrap", fontWeight: 600, flexShrink: 0 }}>
                    KAM {Math.round(v.kam * 100)}% · KAA {Math.round(v.kaa * 100)}%
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 5 }}>
                  {v.scales.map((scale, i) => {
                    const on = sel === i;
                    return (
                      <button key={i} onClick={() => setScores(s => ({ ...s, [v.id]: i }))}
                        style={{ padding: "8px 4px", borderRadius: 8, border: `2px solid ${on ? CAL_BORDER[i] : "#e2e8f0"}`, background: on ? CAL_BG[i] : "#fafafa", cursor: "pointer", transition: "all .1s", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                        <span style={{ fontSize: 9, fontWeight: 800, color: on ? CAL_COLORS[i] : "#cbd5e1", letterSpacing: "0.05em" }}>{CAL_LABELS[i]}</span>
                        <span style={{ fontSize: 9, color: on ? CAL_COLORS[i] : "#cbd5e1", textAlign: "center", lineHeight: 1.3 }}>{scale}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CellDash({ sellers }) {
  if (!sellers.length) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "70px 20px", gap: 10 }}>
      <div style={{ fontSize: 40 }}>🏗️</div>
      <div style={{ fontWeight: 800, fontSize: 16, color: "#0f172a" }}>No hay células aún</div>
      <div style={{ fontSize: 12, color: "#94a3b8" }}>Agrega sellers con nombre de célula para ver el dashboard</div>
    </div>
  );

  const cells = [...new Set(sellers.map(s => s.cell || "Sin célula"))];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {cells.map(cellName => {
        const cs = sellers.filter(s => (s.cell || "Sin célula") === cellName);
        const rows = cs.map(s => ({ ...s, ...calcTCS(s.scores) }));
        const avgKam = rows.reduce((a, r) => a + r.kamScore, 0) / rows.length;
        const avgKaa = rows.reduce((a, r) => a + r.kaaScore, 0) / rows.length;
        const avgTot = rows.reduce((a, r) => a + r.total,    0) / rows.length;
        const st = avgTot > 66
          ? { label: "🔴 Sobrecargada", c: "#dc2626", bg: "#fef2f2", border: "#fca5a5" }
          : avgTot > 44
          ? { label: "🟡 Al límite",    c: "#d97706", bg: "#fffbeb", border: "#fcd34d" }
          : { label: "🟢 Capacidad OK", c: "#16a34a", bg: "#f0fdf4", border: "#86efac" };

        return (
          <div key={cellName} style={{ background: "#fff", borderRadius: 14, border: `1.5px solid ${st.border}`, overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", background: st.bg, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: "#0f172a" }}>{cellName}</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                  {cs.length} sellers · prom KAM <b style={{ color: "#14095B" }}>{Math.round(avgKam)}</b> / KAA <b style={{ color: "#7e22ce" }}>{Math.round(avgKaa)}</b> / Total <b style={{ color: "#0f172a" }}>{Math.round(avgTot)}</b>
                </div>
              </div>
              <div style={{ padding: "7px 16px", borderRadius: 9, background: st.c, color: "#fff", fontWeight: 800, fontSize: 12 }}>{st.label}</div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    {["Seller", "TCS KAM", "TCS KAA", "Total", "Perfil KAM", "Perfil KAA"].map(h => (
                      <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: 9, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.06em", textTransform: "uppercase", borderBottom: "1px solid #f1f5f9" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.sort((a, b) => b.total - a.total).map((r, i) => {
                    const kp_ = prof(r.kamScore);
                    const ap_ = prof(r.kaaScore);
                    return (
                      <tr key={r.id} style={{ background: i % 2 ? "#fafafa" : "#fff", borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "10px 14px", fontWeight: 700, fontSize: 13, color: "#0f172a" }}>{r.name}</td>
                        <td style={{ padding: "10px 14px", fontFamily: "monospace", fontWeight: 800, fontSize: 13, color: "#14095B" }}>{Math.round(r.kamScore)}</td>
                        <td style={{ padding: "10px 14px", fontFamily: "monospace", fontWeight: 800, fontSize: 13, color: "#7e22ce" }}>{Math.round(r.kaaScore)}</td>
                        <td style={{ padding: "10px 14px", fontFamily: "monospace", fontWeight: 800, fontSize: 14, color: "#0f172a" }}>{Math.round(r.total)}</td>
                        <td style={{ padding: "10px 14px" }}>
                          <span style={{ padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 700, color: kp_.color, background: kp_.bg, border: `1px solid ${kp_.border}` }}>{kp_.emoji} {kp_.label}</span>
                        </td>
                        <td style={{ padding: "10px 14px" }}>
                          <span style={{ padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 700, color: ap_.color, background: ap_.bg, border: `1px solid ${ap_.border}` }}>{ap_.emoji} {ap_.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function App() {
  const [sellers, setSellers] = useState([]);
  const [view, setView]       = useState("sellers");
  const [editing, setEditing] = useState(null);
  const [ready, setReady]     = useState(false);
  const [search, setSearch]           = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");

  useEffect(() => {
    supabase.from("sellers").select("*").then(({ data }) => {
      setSellers(data || []);
      setReady(true);
    });
  }, []);

  async function save(data) {
    if (editing?.id) {
      const { data: updated } = await supabase
        .from("sellers")
        .update(data)
        .eq("id", editing.id)
        .select()
        .single();
      setSellers(sellers.map(s => s.id === editing.id ? updated : s));
    } else {
      const { data: inserted } = await supabase
        .from("sellers")
        .insert(data)
        .select()
        .single();
      setSellers([...sellers, inserted]);
    }
    setEditing(null);
    setView("sellers");
  }

  async function del(id) {
    if (!confirm("¿Eliminar este seller?")) return;
    await supabase.from("sellers").delete().eq("id", id);
    setSellers(sellers.filter(s => s.id !== id));
  }

  const cells    = [...new Set(sellers.map(s => s.cell).filter(Boolean))];
  const filtered = sellers.filter(s => {
    const matchSearch  = s.name.toLowerCase().includes(search.toLowerCase()) || (s.cell || "").toLowerCase().includes(search.toLowerCase());
    const matchCountry = countryFilter === "ALL" || s.country === countryFilter;
    return matchSearch && matchCountry;
  });

  if (!ready) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#14095B", color: "rgba(255,255,255,0.4)", fontSize: 14, fontFamily: "system-ui" }}>
      Cargando...
    </div>
  );

  if (view === "eval") return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <EvalForm init={editing} allCells={cells} onSave={save} onCancel={() => { setEditing(null); setView("sellers"); }} />
    </div>
  );

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", fontFamily: "system-ui, sans-serif", background: "#f8fafc" }}>
      <nav style={{ height: 52, background: "#14095B", display: "flex", alignItems: "center", padding: "0 22px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 24 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, color: "#fff" }}>T</div>
          <span style={{ fontWeight: 800, fontSize: 14, color: "#fff", letterSpacing: "-0.01em" }}>TCS Score</span>
          <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.1)", padding: "2px 6px", borderRadius: 99, fontWeight: 700 }}>BETA</span>
        </div>
        {[{ id: "sellers", label: `Sellers (${sellers.length})` }, { id: "cells", label: `Células (${cells.length})` }].map(t => (
          <button key={t.id} onClick={() => setView(t.id)}
            style={{ height: "100%", padding: "0 14px", border: "none", background: "transparent", color: view === t.id ? "#fff" : "rgba(255,255,255,0.45)", fontWeight: view === t.id ? 700 : 400, fontSize: 12, cursor: "pointer", borderBottom: `2px solid ${view === t.id ? "rgba(255,255,255,0.8)" : "transparent"}`, transition: "all .15s", fontFamily: "system-ui" }}>
            {t.label}
          </button>
        ))}
        <button onClick={() => { setEditing(null); setView("eval"); }}
          style={{ marginLeft: "auto", padding: "7px 15px", borderRadius: 9, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 12, fontFamily: "system-ui" }}>
          + Evaluar seller
        </button>
      </nav>

      <main style={{ flex: 1, overflowY: "auto", padding: "20px 22px" }}>
        {view === "sellers" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: "#0f172a" }}>Sellers evaluados</h1>
                <p style={{ margin: "3px 0 0", fontSize: 11, color: "#94a3b8" }}>Perfil TCS por rol · KAM y KAA separados</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 9, padding: 3, gap: 2 }}>
                  {[{ id: "ALL", label: "Todos" }, ...COUNTRIES].map(c => (
                    <button key={c.id} onClick={() => setCountryFilter(c.id)}
                      style={{ padding: "5px 11px", borderRadius: 7, border: "none", background: countryFilter === c.id ? "#14095B" : "transparent", color: countryFilter === c.id ? "#fff" : "#64748b", cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "system-ui", transition: "all .15s", display: "flex", alignItems: "center", gap: 4 }}>
                      {c.flag && <span>{c.flag}</span>}{c.label}
                    </button>
                  ))}
                </div>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar seller o célula..."
                  style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12, color: "#0f172a", outline: "none", width: 180, background: "#fff" }} />
              </div>
            </div>

            {!sellers.length ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "70px 20px", gap: 12 }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg,#eff6ff,#faf5ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>📊</div>
                <div style={{ fontWeight: 800, fontSize: 17, color: "#0f172a" }}>Ningún seller evaluado aún</div>
                <div style={{ fontSize: 12, color: "#94a3b8", maxWidth: 280, textAlign: "center" }}>Evalúa tus sellers para conocer su perfil de consumo y el estado de tu célula.</div>
                <button onClick={() => setView("eval")}
                  style={{ marginTop: 8, padding: "10px 22px", borderRadius: 10, background: "#14095B", color: "#fff", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
                  Evaluar primer seller
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 12 }}>
                {filtered.map(s => (
                  <SellerCard key={s.id} s={s}
                    onEdit={() => { setEditing(s); setView("eval"); }}
                    onDelete={() => del(s.id)} />
                ))}
              </div>
            )}
          </>
        )}
        {view === "cells" && (
          <>
            <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: "#0f172a" }}>Dashboard de células</h1>
                <p style={{ margin: "3px 0 0", fontSize: 11, color: "#94a3b8" }}>Estado de capacidad · escala 0–100 · 🟢 &lt;34 · 🟡 34–66 · 🔴 &gt;66</p>
              </div>
              <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 9, padding: 3, gap: 2 }}>
                {[{ id: "ALL", label: "Todos" }, ...COUNTRIES].map(c => (
                  <button key={c.id} onClick={() => setCountryFilter(c.id)}
                    style={{ padding: "5px 11px", borderRadius: 7, border: "none", background: countryFilter === c.id ? "#14095B" : "transparent", color: countryFilter === c.id ? "#fff" : "#64748b", cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "system-ui", transition: "all .15s", display: "flex", alignItems: "center", gap: 4 }}>
                    {c.flag && <span>{c.flag}</span>}{c.label}
                  </button>
                ))}
              </div>
            </div>
            <CellDash sellers={sellers.filter(s => countryFilter === "ALL" || s.country === countryFilter)} />
          </>
        )}
      </main>
    </div>
  );
}
