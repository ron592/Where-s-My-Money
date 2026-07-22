import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { useWhatIf } from '../hooks/useWhatIf.js';
import { LoadingState, ErrorState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import { tokens } from '../styles/tokens.js';
import { formatNumber } from '../engine/format.js';

const PRESETS = [
  { key: 'income', label: 'ארוויח יותר השנה', min: 0, max: 60000, step: 1000, unit: '₪' },
  { key: 'expenses', label: 'ההוצאות המוכרות יגדלו', min: 0, max: 40000, step: 1000, unit: '₪' },
  { key: 'advances', label: 'אגדיל מקדמות', min: 0, max: 30000, step: 500, unit: '₪' },
  { key: 'reserve', label: 'תגמול מילואים נוסף', min: 0, max: 20000, step: 500, unit: '₪' },
];

export default function WhatIfPage() {
  const navigate = useNavigate();
  const { status, error, profile, yearData, rulePack, scenario, calc: baseline, reload } = useAppData();

  const [values, setValues] = useState({ income: 0, expenses: 0, advances: 0, reserve: 0 });

  const overrides = {
    extraIncome: values.income + values.reserve,
    extraExpenses: values.expenses,
    extraAdvances: values.advances,
  };
  const { result, loading } = useWhatIf({ yearData, profile, rulePack, scenario, overrides });

  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState error={error} onRetry={reload} />;

  const current = result || baseline;
  const dTax = current.incomeTax - baseline.incomeTax;
  const dNi = current.niHealthTotal - baseline.niHealthTotal;
  const dMonthly = current.monthlyReserve - baseline.monthlyReserve;

  const anyChange = values.income || values.expenses || values.advances || values.reserve;

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader title="מה אם…" subtitle="גררו כדי לראות את ההשפעה מיד" onBack={() => navigate(-1)} />

      {/* live delta bar */}
      <div style={{ background: tokens.color.brand, borderRadius: tokens.radius.lg, padding: '14px 15px', color: '#fff', position: 'sticky', top: 0, zIndex: 5 }}>
        <div style={{ font: `600 11px ${tokens.font.family}`, color: tokens.color.brandSoft, marginBottom: 8 }}>
          שינוי מול התכנון הנוכחי {loading && '· מחשב…'}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Delta label="מס" value={dTax} />
          <Delta label="ביטוח לאומי" value={dNi} />
          <Delta label="הפרשה חודשית" value={dMonthly} accent />
        </div>
      </div>

      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {PRESETS.map((p) => (
          <Slider
            key={p.key}
            label={p.label}
            value={values[p.key]}
            min={p.min}
            max={p.max}
            step={p.step}
            unit={p.unit}
            onChange={(v) => setValues((s) => ({ ...s, [p.key]: v }))}
          />
        ))}
      </div>

      {/* distance to next bracket */}
      <div style={{ marginTop: 14, background: '#fff', borderRadius: tokens.radius.lg, padding: '13px 14px', border: `1px solid ${tokens.color.hairline}` }}>
        <div style={{ font: `700 12.5px ${tokens.font.family}`, color: tokens.color.ink, marginBottom: 4 }}>
          התוצאה בתרחיש זה
        </div>
        <Row label="רווח חייב" value={formatNumber(current.taxableProfit)} />
        <Row label="חבות כוללת מוערכת" value={`~${formatNumber(current.totalLiability)}`} />
        <Row label="פער צפוי" value={`~${formatNumber(Math.abs(current.expectedBalance))}`} strong />
        <Row label="הפרשה חודשית מומלצת" value={`~${formatNumber(current.monthlyReserve)}`} strong />
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button
          disabled={!anyChange}
          onClick={() => setValues({ income: 0, expenses: 0, advances: 0, reserve: 0 })}
          style={{ flex: 1, border: `1px solid ${tokens.color.hairlineStrong}`, background: 'transparent', color: tokens.color.inkMuted, borderRadius: tokens.radius.md, padding: 13, font: `700 13px ${tokens.font.family}`, opacity: anyChange ? 1 : 0.5 }}
        >
          איפוס
        </button>
        <button
          style={{ flex: 2, border: 'none', background: tokens.color.brand, color: '#fff', borderRadius: tokens.radius.md, padding: 13, font: `700 13px ${tokens.font.family}` }}
        >
          החל תרחיש זה על התכנון
        </button>
      </div>
      <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, marginTop: 12, textAlign: 'center' }}>
        כל תוצאה כאן היא 🟡 הערכה על הערכה — הערכים מבוססים חבילת כללים {current.ruleVersion} (לאימות).
      </p>
    </div>
  );
}

function Slider({ label, value, min, max, step, unit, onChange }) {
  return (
    <div style={{ background: '#fff', borderRadius: tokens.radius.md, padding: '12px 14px', border: `1px solid ${tokens.color.hairline}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ font: `600 12.5px ${tokens.font.family}`, color: tokens.color.inkMuted }}>{label}</span>
        <span className="num" style={{ font: `800 13px ${tokens.font.family}`, color: tokens.color.brand }}>
          {value > 0 ? '+' : ''}
          {formatNumber(value)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: tokens.color.brand, direction: 'ltr' }}
      />
    </div>
  );
}

function Delta({ label, value, accent }) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  const color = accent ? tokens.color.statusAmberBright : value > 0 ? '#f4b6b6' : value < 0 ? tokens.color.brandSoft : '#fff';
  return (
    <div style={{ flex: 1, background: 'rgba(255,255,255,.07)', borderRadius: 10, padding: '8px 6px', textAlign: 'center' }}>
      <div style={{ font: `600 9.5px ${tokens.font.family}`, color: tokens.color.brandSoft, marginBottom: 3 }}>{label}</div>
      <div className="num" style={{ font: `800 13px ${tokens.font.family}`, color }}>
        {sign}
        {formatNumber(Math.abs(Math.round(value)))}
      </div>
    </div>
  );
}

function Row({ label, value, strong }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderTop: `1px solid ${tokens.color.hairline}` }}>
      <span style={{ font: `${strong ? 700 : 500} 12.5px ${tokens.font.family}`, color: strong ? tokens.color.ink : tokens.color.inkMuted }}>
        {label}
      </span>
      <span className="num" style={{ font: `${strong ? 800 : 600} 13px ${tokens.font.family}`, color: tokens.color.ink }}>
        {value} ₪
      </span>
    </div>
  );
}
