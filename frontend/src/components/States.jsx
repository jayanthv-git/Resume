export function LoadingState({ label = "Loading…", fullPage = false }) {
  return <div className={fullPage ? "state-page" : "state-card"} role="status"><span className="spinner" aria-hidden="true" />{label}</div>;
}

export function ErrorState({ message, onRetry }) {
  return <div className="state-card state-error" role="alert"><strong>Something went wrong</strong><p>{message}</p>{onRetry && <button className="btn btn-secondary" onClick={onRetry}>Try again</button>}</div>;
}

export function EmptyState({ title, message, action }) {
  return <div className="empty-state"><div className="empty-icon" aria-hidden="true">○</div><h2>{title}</h2><p>{message}</p>{action}</div>;
}

export function Notice({ type = "success", children }) {
  return <p className={`notice notice-${type}`} role={type === "error" ? "alert" : "status"}>{children}</p>;
}
