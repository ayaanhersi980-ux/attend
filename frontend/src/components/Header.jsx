import { useClock } from '../utils/helpers';

export default function Header({ title, subtitle, actions }) {
  const clock = useClock();

  return (
    <header className="top-header">
      <div>
        <h2 className="page-title">{title}</h2>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      <div className="header-actions">
        <div className="live-clock">{clock}</div>
        {actions}
      </div>
    </header>
  );
}
