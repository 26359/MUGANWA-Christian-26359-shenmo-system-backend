import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import counterService from '../services/counterService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const INITIAL_FORM = { counterNumber: '', name: '' };

export default function CounterPage() {
  const [counters, setCounters] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'free'
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadCounters = async (mode = filterMode) => {
    setLoading(true);
    setError('');
    try {
      const data = mode === 'free' ? await counterService.getFree() : await counterService.getAll();
      setCounters(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load counters'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCounters('all');
  }, []);

  const handleFilterChange = (mode) => {
    setFilterMode(mode);
    setSuccess('');
    loadCounters(mode);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericNumber = Number(formData.counterNumber);
    if (!formData.counterNumber || Number.isNaN(numericNumber)) {
      setError('A valid counter number is required.');
      return;
    }
    if (!formData.name.trim()) {
      setError('Counter name is required.');
      return;
    }

    const payload = {
      counterNumber: Number(formData.counterNumber),
      name: formData.name.trim(),
    };

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await counterService.update(editingId, payload);
        setSuccess('Counter updated successfully');
      } else {
        const message = await counterService.create(payload);
        setSuccess(typeof message === 'string' ? message : 'Counter saved successfully');
      }
      setFormData(INITIAL_FORM);
      setEditingId(null);
      await loadCounters(filterMode);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save counter'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (counter) => {
    setEditingId(counter.id);
    setFormData({
      counterNumber: String(counter.counterNumber ?? ''),
      name: counter.name || '',
    });
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setError('');
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    setError('');
    setSuccess('');
    try {
      const message = await counterService.remove(target.id);
      setSuccess(typeof message === 'string' ? message : 'Counter deleted successfully');
      if (editingId === target.id) {
        handleCancelEdit();
      }
      await loadCounters(filterMode);
    } catch (err) {
      setError(extractErrorMessage(err, 'Cannot delete counter (it may be assigned to an agent)'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Counters Management</h1>
          <p className="page-subheading">Manage service counters and view unassigned free counters.</p>
        </div>
      </div>

      <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <div className="grid-split">
        <section className="card" aria-labelledby="counter-form-title">
          <div className="card-header">
            <h2 id="counter-form-title" className="card-title">
              {editingId ? 'Edit Counter' : 'Create Counter'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label htmlFor="counterNumber" className="form-label">
                Counter Number<span className="required-mark">*</span>
              </label>
              <input
                id="counterNumber"
                name="counterNumber"
                type="number"
                min="1"
                step="1"
                className="form-control"
                value={formData.counterNumber}
                onChange={handleChange}
                placeholder="e.g., 5"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="counterName" className="form-label">
                Counter Name<span className="required-mark">*</span>
              </label>
              <input
                id="counterName"
                name="name"
                type="text"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Counter 5"
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Plus size={16} aria-hidden="true" />
                {submitting ? 'Saving...' : editingId ? 'Update Counter' : 'Create Counter'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                  <X size={16} aria-hidden="true" />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card" aria-labelledby="counters-list-title">
          <div className="card-header">
            <h2 id="counters-list-title" className="card-title">
              {filterMode === 'free' ? 'Free Counters' : 'All Counters'} ({counters.length})
            </h2>
            <div className="filter-pills">
              <button
                type="button"
                className={`filter-pill ${filterMode === 'all' ? 'active' : ''}`}
                onClick={() => handleFilterChange('all')}
              >
                All counters
              </button>
              <button
                type="button"
                className={`filter-pill ${filterMode === 'free' ? 'active' : ''}`}
                onClick={() => handleFilterChange('free')}
              >
                Free counters
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading counters...</span>
            </div>
          ) : counters.length === 0 ? (
            <div className="empty-box">
              <p>{filterMode === 'free' ? 'No free counters available.' : 'No counters found.'}</p>
            </div>
          ) : (
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Counters table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Counter Number</th>
                    <th>Name</th>
                    <th style={{ width: '180px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {counters.map((counter) => (
                    <tr key={counter.id}>
                      <td>
                        <span className="chip">#{counter.counterNumber}</span>
                      </td>
                      <td>
                        <strong>{counter.name}</strong>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(counter)}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setConfirmDelete(counter)}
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
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Counter"
        message={
          confirmDelete
            ? `Are you sure you want to delete counter #${confirmDelete.counterNumber} (${confirmDelete.name})?`
            : ''
        }
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
