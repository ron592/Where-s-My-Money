import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import Field, { TextInput } from '../components/ui/Field.jsx';
import { calcIncomeTax } from '../engine/incomeTaxCalculator.js';
import { calcNiAndHealth } from '../engine/niHealthCalculator.js';
import { recognizedTrainingFund, niDeductibleAmount } from '../engine/deductions.js';
import { formatNumber } from '../engine/format.js';
import { tokens } from '../styles/tokens.js';

/** Coerce a form value to a non-negative number (blank → 0). */
const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/**
 * Annual estimator — a standalone "what would I owe?" calculator.
 * Enter an annual business income (and optionally expenses + reserve pay) and
 * get an estimate split into income tax, national insurance and health tax,
 * using the active rule pack. Independent of the monthly entries.
 */
export default function CalculatorPage() {
  const navigate = useNavigate();
  const { status, profile, rulePack } = useAppData();

  const [income, setIncome] = useState('');
  const [expenses, setExpenses] = useState('');
  const [reserve, setReserve] = useState('');
  const [trainingFund, setTrainingFund] = useState('');
  const [niPaid, setNiPaid] = useState('');
  const [paid, setPaid] = useState('');
  const [creditPoints, setCreditPoints] = useState(String(profile?.creditPoints ?? 2.25));

  const niRate = rulePack?.selfEmployedDeductions?.niDeductibleRate || 0;

  const result = useMemo(() => {
    if (!rulePack) return null;
    const gross = num(income) + num(reserve); // reserve pay is taxable income
    const taxable = Math.max(0, gross - num(expenses)); // base for NI + health
    // Income-tax-only deductions: training fund capped at min(deposit, 4.5%×taxable,
    // annual cap) + the recognized NI portion.
    const trainingFundRecognized = recognizedTrainingFund(num(trainingFund), taxable, rulePack);
    const niDeductible = niDeductibleAmount(num(niPaid), rulePack);
    const incomeTaxDeductions = trainingFundRecognized + niDeductible;
    const incomeTaxBase = Math.max(0, taxable - incomeTaxDeductions);
    const cp = Number(creditPoints) || 0;
    const it = calcIncomeTax(incomeTaxBase, cp, rulePack);
    const nh = calcNiAndHealth(taxable, rulePack);
    const total = it.tax + nh.total;
    const balance = total - num(paid); // >0 = owe, <0 = refund
    return {
      gross,
      taxable,
      trainingFundRecognized,
      niDeductible,
      incomeTaxDeductions,
      incomeTaxBase,
      incomeTax: it.tax,
      creditValue: it.creditValue,
      surtax: it.surtax,
      ni: nh.ni,
      health: nh.health,
      total,
      paid: num(paid),
      balance,
      effective: gross > 0 ? total / gross : 0,
    };
  }, [income, expenses, reserve, trainingFund, niPaid, paid, creditPoints, rulePack]);

  if (status === 'loading' || !rulePack) return <LoadingState />;

  const hasInput = result && result.gross > 0;

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader
        title="מחשבון שנתי 🧮"
        subtitle="הערכה מהירה של חבות המס לפי סכומים שנתיים"
        onBack={() => navigate('/settings')}
      />

      <div style={{ background: '#fff', border: `1px solid ${tokens.color.hairline}`, borderRadius: tokens.radius.lg, padding: '15px 15px 6px', marginBottom: 14 }}>
        <Field label="הכנסה שנתית מהעסק (₪)">
          <TextInput type="number" inputMode="decimal" step="0.01" autoFocus value={income} onChange={(e) => setIncome(e.target.value)} placeholder="לדוגמה 180,000" />
        </Field>
        <Field label="הוצאות מוכרות שנתיות (₪) — לא חובה">
          <TextInput type="number" inputMode="decimal" step="0.01" value={expenses} onChange={(e) => setExpenses(e.target.value)} placeholder="0" />
        </Field>
        <Field label="תגמולי מילואים שנתיים (₪) — לא חובה" hint="נכללים בהכנסה החייבת, כפי שהמנוע מחשב">
          <TextInput type="number" inputMode="decimal" step="0.01" value={reserve} onChange={(e) => setReserve(e.target.value)} placeholder="0" />
        </Field>

        <div style={{ font: `700 11px ${tokens.font.family}`, color: tokens.color.muted, margin: '6px 0 10px' }}>
          ניכויים למס הכנסה (מפחיתים מס הכנסה בלבד)
        </div>
        <Field
          label="קרן השתלמות — הפקדה שנתית (₪)"
          hint={`מוכר עד ${Math.round((rulePack.selfEmployedDeductions?.trainingFundDeductibleRateOfIncome || 0) * 100)}% מההכנסה החייבת ועד ${formatNumber(rulePack.selfEmployedDeductions?.trainingFundAnnualCap || 0)} ₪${num(trainingFund) > 0 ? ` · מוכר: ${formatNumber(Math.round(result.trainingFundRecognized))} ₪` : ''}`}
        >
          <TextInput type="number" inputMode="decimal" step="0.01" value={trainingFund} onChange={(e) => setTrainingFund(e.target.value)} placeholder="0" />
        </Field>
        <Field
          label="דמי ביטוח לאומי ששולמו כעצמאי (₪)"
          hint={`מוכר לניכוי ~${Math.round(niRate * 100)}%${num(niPaid) > 0 ? ` = ${formatNumber(Math.round(result.niDeductible))} ₪` : ''}`}
        >
          <TextInput type="number" inputMode="decimal" step="0.01" value={niPaid} onChange={(e) => setNiPaid(e.target.value)} placeholder="0" />
        </Field>

        <Field label="נקודות זיכוי" hint="ברירת מחדל מהפרופיל שלך — ניתן לשנות">
          <TextInput type="number" step="0.25" value={creditPoints} onChange={(e) => setCreditPoints(e.target.value)} />
        </Field>
        <Field label="מקדמות ומס ששולם השנה (₪) — לא חובה" hint="ניכוי במקור + מקדמות ששולמו — כדי לחשב החזר/יתרה">
          <TextInput type="number" inputMode="decimal" step="0.01" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" />
        </Field>
      </div>

      {!hasInput ? (
        <div style={{ textAlign: 'center', color: tokens.color.muted, font: `500 12.5px/1.7 ${tokens.font.family}`, padding: '12px 8px' }}>
          הזינו הכנסה שנתית כדי לראות את פירוק החבות המשוער.
        </div>
      ) : (
        <>
          <div style={{ font: `700 12px ${tokens.font.family}`, color: tokens.color.muted, margin: '4px 0 8px' }}>
            הכנסה חייבת: <span className="num">{formatNumber(result.taxable)} ₪</span>
            {result.incomeTaxDeductions > 0 && (
              <> · בסיס למס הכנסה: <span className="num">{formatNumber(result.incomeTaxBase)} ₪</span></>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <ResultRow label="מס הכנסה" value={result.incomeTax} color={tokens.color.brand}
              note={result.surtax > 0 ? `כולל מס יסף ${formatNumber(result.surtax)} ₪` : `לאחר זיכוי ${formatNumber(result.creditValue)} ₪`} />
            <ResultRow label="ביטוח לאומי" value={result.ni} color={tokens.color.provCalculated} />
            <ResultRow label="מס בריאות" value={result.health} color={tokens.color.provOfficial} />
          </div>

          <div style={{ background: tokens.color.brand, borderRadius: tokens.radius.lg, padding: '16px 16px', marginTop: 12, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ font: `600 12px ${tokens.font.family}`, color: tokens.color.brandTintText }}>סה״כ חבות שנתית משוערת</div>
              <div style={{ font: `500 11px ${tokens.font.family}`, color: tokens.color.brandSoft, marginTop: 3 }}>
                שיעור אפקטיבי כ־{Math.round(result.effective * 100)}% · ~{formatNumber(result.total / 12)} ₪ לחודש
              </div>
            </div>
            <div className="num" style={{ font: `800 22px ${tokens.font.family}` }}>{formatNumber(result.total)} ₪</div>
          </div>

          <BalanceRow balance={result.balance} paid={result.paid} />
        </>
      )}

      <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, marginTop: 14 }}>
        הערכה בלבד לפי חבילת הכללים <b>{rulePack.id}</b>{rulePack.verified ? '' : ' 🟠 (טעונת אימות)'} · אינה חישוב מס רשמי.
      </p>
    </div>
  );
}

/** Refund / owe summary — expected tax to pay or refund due, for the year. */
function BalanceRow({ balance, paid }) {
  const owe = balance > 1;
  const refund = balance < -1;
  const bg = refund ? tokens.color.statusGreen : owe ? tokens.color.statusRed : tokens.color.muted;
  const title = refund ? 'החזר מס צפוי 🎉' : owe ? 'מס צפוי לתשלום' : 'מאוזן — אין יתרה';
  const caption = refund
    ? 'לפי הסכומים שהזנת, אתה צפוי להיות זכאי להחזר'
    : owe
      ? 'לפי הסכומים שהזנת, צפויה יתרה לתשלום'
      : 'החבות שווה למה ששולם';
  return (
    <div style={{ background: bg, borderRadius: tokens.radius.lg, padding: '14px 16px', marginTop: 10, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ font: `800 14px ${tokens.font.family}` }}>{title}</div>
        <div style={{ font: `500 11px ${tokens.font.family}`, opacity: 0.9, marginTop: 3 }}>
          {caption}{paid > 0 ? ` · שולם ${formatNumber(paid)} ₪` : ''}
        </div>
      </div>
      <div className="num" style={{ font: `800 20px ${tokens.font.family}` }}>{formatNumber(Math.abs(Math.round(balance)))} ₪</div>
    </div>
  );
}

function ResultRow({ label, value, note, color }) {
  return (
    <div style={{ background: '#fff', border: `1px solid ${tokens.color.hairline}`, borderRadius: tokens.radius.lg, padding: '13px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ font: `800 14px ${tokens.font.family}`, color: tokens.color.ink }}>{label}</div>
        {note && <div style={{ font: `500 11px ${tokens.font.family}`, color: tokens.color.muted, marginTop: 3 }}>{note}</div>}
      </div>
      <div className="num" style={{ font: `800 17px ${tokens.font.family}`, color }}>{formatNumber(value)} ₪</div>
    </div>
  );
}
