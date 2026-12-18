import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, Eye, Plus, RotateCcw, Trash2 } from 'lucide-react';
import serviceRequestService from '../services/serviceRequestService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

const STATUS_FILTERS = ['ALL', 'OPENED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED_UNRESOLVED'];

export default function ServiceRequestPage() {
  const location = useLocation();
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [isDateFilterActive, setIsDateFilterActive] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchRequests = useCallback(async (status, dateActive, start, end) => {
    setLoading(true);
    setError('');
    try {
      let data;
      if (dateActive && start && end) {
        data = await serviceRequestService.getBetween(start, end);
      } else if (status && status !== 'ALL') {
        data = await serviceRequestService.getByStatus(status);
      } else {
        data = await serviceRequestService.getAll();
      }
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load service requests'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests('ALL', false, '', '');
  }, [fetchRequests]);

  const handleStatusFilter = (nextStatus) => {
    setStatusFilter(nextStatus);
    setIsDateFilterActive(false);
    setSuccess('');
    fetchRequests(nextStatus, false, '', '');
  };

  const handleDateFilterSubmit = (e) => {
    e.preventDefault();
    if (!fromDate || !toDate) {
      setError('Please select both From date and To date.');
      return;
    }
    if (fromDate > toDate) {
      setError('From date cannot be later than To date.');
      return;
    }
    setIsDateFilterActive(true);
    setStatusFilter('ALL');
    setSuccess('');
    fetchRequests('ALL', true, fromDate, toDate);
  };

  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setIsDateFilterActive(false);
    setStatusFilter('ALL');
    setSuccess('');
    fetchRequests('ALL', false, '', '');
  };

  const handleStatusTransition = async (id, nextStatus) => {
    setError('');
    setSuccess('');
    try {
      const message = await serviceRequestService.updateStatus(id, nextStatus);
      setSuccess(
        typeof message === 'string' ? message : 'Service request status updated successfully'
      );
      await fetchRequests(statusFilter, isDateFilterActive, fromDate, toDate);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update service request status'));
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    setError('');
    setSuccess('');
    try {
      const message = await serviceRequestService.remove(target.id);
      setSuccess(typeof message === 'string' ? message : 'Service request deleted successfully');
      await fetchRequests(statusFilter, isDateFilterActive, fromDate, toDate);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete service request'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Service Requests</h1>
          <p className="page-subheading">
            Filter requests by status or date range, manage workflow transitions, and inspect details.
          </p>
        </div>
        <Link to="/service-requests/new" className="btn btn-primary">
          <Plus size={16} aria-hidden="true" />
          New service request
        </Link>
      </div>

      <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <section className="card">
        <div className="toolbar">
          <div>
            <div className="form-label" style={{ marginBottom: '0.45rem' }}>
              Filter by Status
            </div>
            <div className="filter-pills">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-pill ${
                    !isDateFilterActive && statusFilter === status ? 'active' : ''
                  }`}
                  onClick={() => handleStatusFilter(status)}
                >
                  {status === 'ALL' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleDateFilterSubmit}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'flex-end' }}
          >
            <div className="form-field">
              <label htmlFor="from-date" className="form-label">
                From date
              </label>
              <input
                id="from-date"
                type="date"
                className="form-control"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="to-date" className="form-label">
                To date
              </label>
              <input
                id="to-date"
                type="date"
                className="form-control"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Calendar size={16} aria-hidden="true" />
              Show
            </button>
            {(isDateFilterActive || statusFilter !== 'ALL') && (
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                <RotateCcw size={16} aria-hidden="true" />
                Reset
              </button>
            )}
          </form>
        </div>

        {loading ? (
          <div className="loading-box" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Loading service requests...</span>
          </div>
        ) : requests.length === 0 ? (
          <div className="empty-box">
            <p>No service requests match the current filter.</p>
          </div>
        ) : (
          <div
            className="table-wrapper"
            tabIndex={0}
            role="region"
            aria-label="Service requests table"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request Date</th>
                  <th>Customer</th>
                  <th>Agent</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{req.requestDate}</td>
                    <td>
                      {req.customer ? (
                        <div>
                          <strong>
                            {req.customer.firstName} {req.customer.lastName}
                          </strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {req.customer.customerCode}
                          </div>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {req.agent ? (
                        <Link to={`/agents/${req.agent.id}`}>
                          {req.agent.firstName} {req.agent.lastName}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <Link to={`/service-requests/${req.id}`} style={{ fontWeight: 600 }}>
                        {req.subject}
                      </Link>
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link to={`/service-requests/${req.id}`} className="btn btn-secondary btn-sm">
                          <Eye size={14} aria-hidden="true" />
                          Details
                        </Link>

                        {req.status === 'OPENED' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-outline-blue btn-sm"
                              onClick={() => handleStatusTransition(req.id, 'IN_PROGRESS')}
                            >
                              IN_PROGRESS
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => handleStatusTransition(req.id, 'CLOSED_UNRESOLVED')}
                            >
                              CLOSED_UNRESOLVED
                            </button>
                          </>
                        )}

                        {req.status === 'IN_PROGRESS' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-outline-green btn-sm"
                              onClick={() => handleStatusTransition(req.id, 'RESOLVED')}
                            >
                              RESOLVED
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => handleStatusTransition(req.id, 'CLOSED_UNRESOLVED')}
                            >
                              CLOSED_UNRESOLVED
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => setConfirmDelete(req)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Service Request"
        message={
          confirmDelete
            ? `Are you sure you want to delete service request "${confirmDelete.subject}" (${confirmDelete.requestDate})?`
            : ''
        }
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
