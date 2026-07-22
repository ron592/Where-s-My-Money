import { tokens } from '../../styles/tokens.js';

/** Base white surface card. */
export default function Card({ children, dark = false, style, as: Tag = 'div', ...rest }) {
  return (
    <Tag
      style={{
        background: dark ? tokens.color.brand : tokens.color.card,
        borderRadius: tokens.radius.lg,
        padding: '13px 14px',
        border: dark ? 'none' : `1px solid ${tokens.color.hairline}`,
        boxShadow: dark ? 'none' : tokens.shadow.card,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
