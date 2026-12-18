import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import skillService from '../services/skillService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';

export default function SkillPage() {
  const [skills, setSkills] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'unused'
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadSkills = async (mode = filterMode) => {
    setLoading(true);
    setError('');
    try {
      const data = mode === 'unused' ? await skillService.getUnused() : await skillService.getAll();
      setSkills(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load skills'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills('all');
  }, []);

  const handleFilterChange = (mode) => {
    setFilterMode(mode);
    setSuccess('');
    loadSkills(mode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Skill name is required.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await skillService.update(editingId, { name: trimmed });
        setSuccess('Skill updated successfully');
      } else {
        const message = await skillService.create({ name: trimmed });
        setSuccess(typeof message === 'string' ? message : 'Skill saved successfully');
      }
      setName('');
      setEditingId(null);
      await loadSkills(filterMode);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save skill'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (skill) => {
    setEditingId(skill.id);
    setName(skill.name || '');
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setError('');
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    setError('');
    setSuccess('');
    try {
      const message = await skillService.remove(target.id);
      setSuccess(typeof message === 'string' ? message : 'Skill deleted successfully');
      if (editingId === target.id) {
        handleCancelEdit();
      }
      await loadSkills(filterMode);
    } catch (err) {
      setError(extractErrorMessage(err, 'Cannot delete skill (it may be assigned to an agent)'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Skills Management</h1>
          <p className="page-subheading">Create, update, and manage agent service skills.</p>
        </div>
      </div>

      <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <div className="grid-split">
        <section className="card" aria-labelledby="skill-form-title">
          <div className="card-header">
            <h2 id="skill-form-title" className="card-title">
              {editingId ? 'Edit Skill' : 'Add New Skill'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label htmlFor="skill-name" className="form-label">
                Skill Name<span className="required-mark">*</span>
              </label>
              <input
                id="skill-name"
                name="name"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Billing, Technical Support"
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Plus size={16} aria-hidden="true" />
                {submitting ? 'Saving...' : editingId ? 'Update Skill' : 'Add Skill'}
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

        <section className="card" aria-labelledby="skills-list-title">
          <div className="card-header">
            <h2 id="skills-list-title" className="card-title">
              Skills ({skills.length})
            </h2>
            <div className="filter-pills">
              <button
                type="button"
                className={`filter-pill ${filterMode === 'all' ? 'active' : ''}`}
                onClick={() => handleFilterChange('all')}
              >
                All skills
              </button>
              <button
                type="button"
                className={`filter-pill ${filterMode === 'unused' ? 'active' : ''}`}
                onClick={() => handleFilterChange('unused')}
              >
                Unused skills
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading skills...</span>
            </div>
          ) : skills.length === 0 ? (
            <div className="empty-box">
              <p>No skills found.</p>
            </div>
          ) : (
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Skills table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Skill Name</th>
                    <th style={{ width: '180px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {skills.map((skill) => (
                    <tr key={skill.id}>
                      <td>
                        <strong>{skill.name}</strong>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(skill)}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setConfirmDelete(skill)}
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
        title="Delete Skill"
        message={
          confirmDelete
            ? `Are you sure you want to delete skill "${confirmDelete.name}"?`
            : ''
        }
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
