import { PROVENANCE_META } from '../../config/constants.js';

/** A small coloured dot marking where a number came from (🔵🟡🟢🟣…). */
export default function ProvenanceDot({ type, size = 8, style }) {
  const meta = PROVENANCE_META[type];
  if (!meta) return null;
  return (
    <span
      role="img"
      aria-label={`מקור: ${meta.label}`}
      title={meta.label}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: meta.color,
        verticalAlign: 'middle',
        marginInlineStart: 5,
        flex: 'none',
        ...style,
      }}
    />
  );
}
