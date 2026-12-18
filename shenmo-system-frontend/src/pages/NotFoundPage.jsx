import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="card empty-box" style={{ padding: '4rem 1.5rem' }}>
      <AlertTriangle size={42} color="#c2410c" aria-hidden="true" />
      <h1 className="page-heading" style={{ marginTop: '0.5rem' }}>
        404 — Page Not Found
      </h1>
      <p className="page-subheading" style={{ maxWidth: '460px' }}>
        The page you requested does not exist or has been moved. Use the navigation menu or return to the dashboard.
      </p>
      <div className="form-actions" style={{ marginTop: '1rem' }}>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
