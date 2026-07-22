import { STATUS } from '../config/constants.js';

/**
 * Uncertainty engine (pure).
 * Produces a confidence level, a status colour, and a low/high range rather
 * than a single false-precision number. Wider spread + more estimated inputs
 * ⇒ lower confidence and a wider band.
 */
export function assessUncertainty({ totalLiability, expectedBalance, estimatedShare, missingInfoCount = 0 }) {
  // Confidence 0..1 — starts high, eroded by estimated share and missing info.
  let confidence = 1 - estimatedShare * 0.7 - Math.min(missingInfoCount, 5) * 0.05;
  confidence = Math.max(0.15, Math.min(1, confidence));

  const spread = (1 - confidence) * 0.5; // up to ±25%
  const estimateRange = {
    low: Math.max(0, totalLiability * (1 - spread)),
    high: totalLiability * (1 + spread),
  };

  let confidenceLabel = 'גבוהה';
  if (confidence < 0.5) confidenceLabel = 'נמוכה';
  else if (confidence < 0.75) confidenceLabel = 'בינונית';

  // Status colour is driven by the projected balance relative to liability.
  const gapRatio = totalLiability > 0 ? expectedBalance / totalLiability : 0;
  let statusColor = STATUS.GREEN;
  if (missingInfoCount > 0 && estimatedShare > 0.8) statusColor = STATUS.GREY;
  else if (gapRatio > 0.25) statusColor = STATUS.RED;
  else if (gapRatio > 0.08) statusColor = STATUS.AMBER;

  return {
    confidence,
    confidenceLabel,
    estimateRange,
    statusColor,
    trace: {
      step: 'uncertainty',
      inputs: { estimatedShare, missingInfoCount, gapRatio },
      formula: 'confidence = 1 − 0.7·estimatedShare − 0.05·missingInfo',
    },
  };
}
