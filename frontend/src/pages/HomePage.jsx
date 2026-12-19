import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  ClipboardList,
  Monitor,
  UserCheck,
  Users,
} from 'lucide-react';
import customerService from '../services/customerService';
import agentService from '../services/agentService';
import counterService from '../services/counterService';
import serviceRequestService from '../services/serviceRequestService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import StatusBadge from '../components/StatusBadge';

const ALL_STATUSES = ['OPENED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED_UNRESOLVED'];

export default function HomePage() {
  const [summary, setSummary] = useState(null);
  const [statusCounts, setStatusCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [customers, agents, freeCounters, statsRows] = await Promise.all([
          customerService.getAll(),
          agentService.getAll(),
          counterService.getFree(),
          serviceRequestService.getStatsByStatus(),
        ]);

        if (!active) return;
        setSummary({
          customers: Array.isArray(customers) ? customers.length : 0,
          agents: Array.isArray(agents) ? agents.length : 0,
          freeCounters: Array.isArray(freeCounters) ? freeCounters.length : 0,
        });

        const mapped = {};
        for (const status of ALL_STATUSES) {
          mapped[status] = 0;
        }
        if (Array.isArray(statsRows)) {
          for (const row of statsRows) {
            if (Array.isArray(row) && row.length >= 2) {
              mapped[row[0]] = Number(row[1]) || 0;
            }
          }
        }
        setStatusCounts(mapped);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Failed to load dashboard statistics'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const totalRequests = Object.values(statusCounts).reduce((sum, val) => sum + val, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Shenmo Customer Service Dashboard</h1>
          <p className="page-subheading">
            Manage customers, agents, counters, skills, service requests, and service notes.
          </p>
        </div>
        <div className="form-actions">
          <Link to="/service-requests/new" className="btn btn-primary">
            Create Service Request
          </Link>
          <Link to="/service-requests" className="btn btn-secondary">
            View All Requests
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      {loading ? (
        <div className="card loading-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <span>Loading live dashboard statistics...</span>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="System statistics">
            <div className="stat-card">
              <div>
                <p className="stat-label">Total Customers</p>
                <p className="stat-value">{summary?.customers ?? 0}</p>
              </div>
              <div className="stat-icon">
                <Users size={20} aria-hidden="true" />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <p className="stat-label">Total Agents</p>
                <p className="stat-value">{summary?.agents ?? 0}</p>
              </div>
              <div className="stat-icon">
                <UserCheck size={20} aria-hidden="true" />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <p className="stat-label">Free Counters</p>
                <p className="stat-value">{summary?.freeCounters ?? 0}</p>
              </div>
              <div className="stat-icon">
                <Monitor size={20} aria-hidden="true" />
              </div>
            </div>

          </section>

          <div className="grid-2">
            <section className="card" aria-labelledby="status-breakdown-heading">
              <div className="card-header">
                <h2 id="status-breakdown-heading" className="card-title">
                  Service Requests by Status
                </h2>
                <span className="chip">{totalRequests} total</span>
              </div>

              <div className="status-breakdown-list">
                {ALL_STATUSES.map((status) => {
                  const count = statusCounts[status] ?? 0;
                  const pct = totalRequests > 0 ? Math.round((count / totalRequests) * 100) : 0;
                  return (
                    <div key={status} className="status-bar-row">
                      <div className="status-bar-meta">
                        <StatusBadge status={status} />
                        <strong>
                          {count} ({pct}%)
                        </strong>
                      </div>
                      <div className="status-bar-track">
                        <div
                          className={`status-bar-fill fill-${status}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card" aria-labelledby="quick-access-heading">
              <div className="card-header">
                <h2 id="quick-access-heading" className="card-title">
                  Quick Access Modules
                </h2>
              </div>

              <div className="form-stack">
                <Link to="/customers" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={16} aria-hidden="true" />
                    Manage Customers & Search
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/agents" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <UserCheck size={16} aria-hidden="true" />
                    Agents, Skills & Counter Assignments
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/counters" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Monitor size={16} aria-hidden="true" />
                    Counters & Free Counter Filter
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/skills" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Award size={16} aria-hidden="true" />
                    Configure Service Skills
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/service-requests" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ClipboardList size={16} aria-hidden="true" />
                    Service Requests & Resolution Notes
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
