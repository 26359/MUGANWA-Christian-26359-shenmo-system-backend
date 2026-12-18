import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FilePlus2, History } from 'lucide-react';
import serviceRequestService from '../services/serviceRequestService';
import serviceNoteService from '../services/serviceNoteService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import StatusBadge from '../components/StatusBadge';

const INITIAL_NOTE = {
  actionTaken: '',
  details: '',
  minutesSpent: '',
};

export default function ServiceRequestDetailPage() {
  const { id } = useParams();

  const [request, setRequest] = useState(null);
  const [noteForm, setNoteForm] = useState(INITIAL_NOTE);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [noteError, setNoteError] = useState('');
  const [noteSuccess, setNoteSuccess] = useState('');

  const loadRequest = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await serviceRequestService.getById(id);
      setRequest(data);
    } catch (err) {
      setRequest(null);
      setLoadError(extractErrorMessage(err, 'Failed to load service request details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const handleNoteChange = (e) => {
    const { name, value } = e.target;
    setNoteForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    const trimmedAction = noteForm.actionTaken.trim();
    const trimmedDetails = noteForm.details.trim();
    const minutes = Number(noteForm.minutesSpent);

    if (!trimmedAction || !trimmedDetails || noteForm.minutesSpent === '' || Number.isNaN(minutes)) {
      setNoteError('Action taken, details, and valid minutes spent are required.');
      return;
    }

    setSubmitting(true);
    setNoteError('');
    setNoteSuccess('');
    try {
      const message = await serviceNoteService.create(id, {
        actionTaken: trimmedAction,
        details: trimmedDetails,
        minutesSpent: Number(noteForm.minutesSpent),
      });
      setNoteSuccess(typeof message === 'string' ? message : 'Service note saved successfully');
      setNoteForm(INITIAL_NOTE);
      await loadRequest();
    } catch (err) {
      setNoteError(extractErrorMessage(err, 'Failed to save service note'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Service Request Details</h1>
          <p className="page-subheading">
            Review request assignment, status, and add resolution service notes.
          </p>
        </div>
        <div className="form-actions">
          {request?.customer?.customerCode && (
            <Link
              to={`/customers/${encodeURIComponent(request.customer.customerCode)}/service-notes`}
              className="btn btn-outline-blue"
            >
              <History size={16} aria-hidden="true" />
              Customer Service-Note History
            </Link>
          )}
          <Link to="/service-requests" className="btn btn-secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to service requests
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={loadError} />

      {loading ? (
        <div className="card loading-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <span>Loading service request...</span>
        </div>
      ) : !request ? (
        <div className="card empty-box">
          <p>{loadError || 'Service request not found.'}</p>
        </div>
      ) : (
        <>
          <section className="card" aria-labelledby="request-summary-title">
            <div className="card-header">
              <h2 id="request-summary-title" className="card-title">
                {request.subject}
              </h2>
              <StatusBadge status={request.status} />
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">Request Date</div>
                <div className="detail-value">{request.requestDate}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Customer</div>
                <div className="detail-value">
                  {request.customer
                    ? `${request.customer.firstName} ${request.customer.lastName} (${request.customer.customerCode})`
                    : '—'}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Agent</div>
                <div className="detail-value">
                  {request.agent ? (
                    <Link to={`/agents/${request.agent.id}`}>
                      {request.agent.firstName} {request.agent.lastName}
                    </Link>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Status</div>
                <div className="detail-value">
                  <StatusBadge status={request.status} />
                </div>
              </div>
            </div>
          </section>

          <section className="card" style={{ marginTop: '1.25rem' }} aria-labelledby="service-note-section-title">
            <div className="card-header">
              <h2 id="service-note-section-title" className="card-title">
                Add Service Note
              </h2>
            </div>

            <AlertBanner type="success" message={noteSuccess} onDismiss={() => setNoteSuccess('')} />
            <AlertBanner type="error" message={noteError} onDismiss={() => setNoteError('')} />

            {request.status !== 'RESOLVED' ? (
              <div className="alert alert-warning" role="status" style={{ marginBottom: 0 }}>
                <span>Service notes are only for RESOLVED service requests</span>
              </div>
            ) : (
              <form onSubmit={handleNoteSubmit} className="form-stack">
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="actionTaken" className="form-label">
                      Action Taken<span className="required-mark">*</span>
                    </label>
                    <input
                      id="actionTaken"
                      name="actionTaken"
                      type="text"
                      className="form-control"
                      value={noteForm.actionTaken}
                      onChange={handleNoteChange}
                      placeholder="e.g., Fixed billing configuration"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="minutesSpent" className="form-label">
                      Minutes Spent<span className="required-mark">*</span>
                    </label>
                    <input
                      id="minutesSpent"
                      name="minutesSpent"
                      type="number"
                      min="1"
                      step="1"
                      className="form-control"
                      value={noteForm.minutesSpent}
                      onChange={handleNoteChange}
                      placeholder="e.g., 30"
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="details" className="form-label">
                    Details<span className="required-mark">*</span>
                  </label>
                  <textarea
                    id="details"
                    name="details"
                    className="form-control"
                    value={noteForm.details}
                    onChange={handleNoteChange}
                    placeholder="Describe the resolution steps and outcome..."
                    required
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    <FilePlus2 size={16} aria-hidden="true" />
                    {submitting ? 'Saving Note...' : 'Save Service Note'}
                  </button>
                </div>
              </form>
            )}
          </section>
        </>
      )}
    </div>
  );
}
