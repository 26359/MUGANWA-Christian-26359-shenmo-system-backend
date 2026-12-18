import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import agentService from '../services/agentService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const INITIAL_FORM = { firstName: '', lastName: '', email: '' };

export default function AgentPage() {
  const [agents, setAgents] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingAgent, setEditingAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadAgents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await agentService.getAll();
      setAgents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load agents'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
    };

    if (!trimmed.firstName || !trimmed.lastName || !trimmed.email) {
      setError('First name, last name, and email are required.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      if (editingAgent) {
        // Preserve existing counter because AgentService.update sets counter from request body
        await agentService.update(editingAgent.id, {
          ...trimmed,
          counter: editingAgent.counter || null,
        });
        setSuccess('Agent updated successfully');
      } else {
        const message = await agentService.create(trimmed);
        setSuccess(typeof message === 'string' ? message : 'Agent saved successfully');
      }
      setFormData(INITIAL_FORM);
      setEditingAgent(null);
      await loadAgents();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save agent'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (agent) => {
    setEditingAgent(agent);
    setFormData({
      firstName: agent.firstName || '',
      lastName: agent.lastName || '',
      email: agent.email || '',
    });
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditingAgent(null);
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
      const message = await agentService.remove(target.id);
      setSuccess(typeof message === 'string' ? message : 'Agent deleted successfully');
      if (editingAgent?.id === target.id) {
        handleCancelEdit();
      }
      await loadAgents();
    } catch (err) {
      setError(
        extractErrorMessage(err, 'Cannot delete agent (they may have assigned service requests)')
      );
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Agents Management</h1>
          <p className="page-subheading">
            Manage service agents, inspect assigned counters and skills, or click a first name for details.
          </p>
        </div>
      </div>

      <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <div className="grid-split">
        <section className="card" aria-labelledby="agent-form-title">
          <div className="card-header">
            <h2 id="agent-form-title" className="card-title">
              {editingAgent ? 'Edit Agent' : 'Create Agent'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label htmlFor="agent-firstName" className="form-label">
                First Name<span className="required-mark">*</span>
              </label>
              <input
                id="agent-firstName"
                name="firstName"
                type="text"
                className="form-control"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="e.g., John"
                autoComplete="given-name"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="agent-lastName" className="form-label">
                Last Name<span className="required-mark">*</span>
              </label>
              <input
                id="agent-lastName"
                name="lastName"
                type="text"
                className="form-control"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="e.g., Doe"
                autoComplete="family-name"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="agent-email" className="form-label">
                Email<span className="required-mark">*</span>
              </label>
              <input
                id="agent-email"
                name="email"
                type="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g., john@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Plus size={16} aria-hidden="true" />
                {submitting ? 'Saving...' : editingAgent ? 'Update Agent' : 'Create Agent'}
              </button>
              {editingAgent && (
                <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                  <X size={16} aria-hidden="true" />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card" aria-labelledby="agents-list-title">
          <div className="card-header">
            <h2 id="agents-list-title" className="card-title">
              Agents ({agents.length})
            </h2>
          </div>

          {loading ? (
            <div className="loading-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading agents...</span>
            </div>
          ) : agents.length === 0 ? (
            <div className="empty-box">
              <p>No agents found.</p>
            </div>
          ) : (
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Agents table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Email</th>
                    <th>Counter</th>
                    <th>Assigned Skills</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {agents.map((agent) => (
                    <tr key={agent.id}>
                      <td>
                        <Link to={`/agents/${agent.id}`} style={{ fontWeight: 700 }}>
                          {agent.firstName}
                        </Link>
                      </td>
                      <td>{agent.lastName}</td>
                      <td>{agent.email}</td>
                      <td>
                        {agent.counter ? (
                          <span className="chip">
                            #{agent.counter.counterNumber} ({agent.counter.name})
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
                        )}
                      </td>
                      <td>
                        {Array.isArray(agent.skills) && agent.skills.length > 0 ? (
                          <div className="chip-list">
                            {agent.skills.map((skill) => (
                              <span key={skill.id} className="chip">
                                {skill.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>No skills</span>
                        )}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(agent)}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setConfirmDelete(agent)}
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
        title="Delete Agent"
        message={
          confirmDelete
            ? `Are you sure you want to delete agent ${confirmDelete.firstName} ${confirmDelete.lastName}?`
            : ''
        }
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
