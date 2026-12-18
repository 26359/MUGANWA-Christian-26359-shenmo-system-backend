import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Trash2 } from 'lucide-react';
import serviceNoteService from '../services/serviceNoteService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';

export default function CustomerHistoryPage() {
  const { customerCode } = useParams();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await serviceNoteService.getByCustomerCode(customerCode);
      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load customer service notes'));
    } finally {
      setLoading(false);
    }
  }, [customerCode]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    setError('');
    setSuccess('');
    try {
      const message = await serviceNoteService.remove(target.id);
      setSuccess(typeof message === 'string' ? message : 'Service note deleted successfully');
      await loadNotes();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete service note'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Service Note History — {customerCode}</h1>
          <p className="page-subheading">
            Historical service notes recorded for resolved requests of customer {customerCode}.
          </p>
        </div>
        <Link to="/customers" className="btn btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to customers
        </Link>
      </div>

      <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <section className="card">
        <div className="card-header">
          <h2 className="card-title">Recorded Service Notes ({notes.length})</h2>
        </div>

        {loading ? (
          <div className="loading-box" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Loading service note history...</span>
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-box">
            <p>No service note yet</p>
          </div>
        ) : (
          <div
            className="table-wrapper"
            tabIndex={0}
            role="region"
            aria-label="Customer service notes table"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Written Date</th>
                  <th>Action Taken</th>
                  <th>Details</th>
                  <th>Minutes Spent</th>
                  <th>Service Request</th>
                  <th style={{ width: '120px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {notes.map((note) => (
                  <tr key={note.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{note.writtenDate}</td>
                    <td>
                      <strong>{note.actionTaken}</strong>
                    </td>
                    <td>{note.details}</td>
                    <td>
                      <span className="chip">
                        <Clock size={12} style={{ marginRight: '0.3rem' }} aria-hidden="true" />
                        {note.minutesSpent} min
                      </span>
                    </td>
                    <td>
                      {note.serviceRequest ? (
                        <Link to={`/service-requests/${note.serviceRequest.id}`}>
                          {note.serviceRequest.subject}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => setConfirmDelete(note)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Delete
                      </button>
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
        title="Delete Service Note"
        message={
          confirmDelete
            ? `Are you sure you want to delete the service note "${confirmDelete.actionTaken}" written on ${confirmDelete.writtenDate}?`
            : ''
        }
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
