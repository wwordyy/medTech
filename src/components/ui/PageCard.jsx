import './PageCard.css';

export default function PageCard({ title, icon, children }) {
  return (
    <div className="page-card">
      <div className="page-card-header">
        <span className="page-icon">{icon}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
