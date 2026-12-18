import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import customerService from '../services/customerService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  customerCode: '',
  phone: '',
  email: '',
};

export default function CustomerPage() {
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [searchLastName, setSearchLastName] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadAllCustomers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await customerService.getAll();
      setCustomers(Array.isArray(data) ? data : []);
      setIsSearchActive(false);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load customers'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllCustomers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      customerCode: formData.customerCode.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
    };

    if (
      !payload.firstName ||
      !payload.lastName ||
      !payload.customerCode ||
      !payload.phone ||
      !payload.email
    ) {
      setError('All customer fields are required.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await customerService.update(editingId, payload);
        setSuccess('Customer updated successfully');
      } else {
        const message = await customerService.create(payload);
        setSuccess(typeof message === 'string' ? message : 'Customer saved successfully');
      }
      setFormData(INITIAL_FORM);
      setEditingId(null);
      if (isSearchActive && searchLastName.trim()) {
        const results = await customerService.searchByLastName(searchLastName.trim());
        setCustomers(Array.isArray(results) ? results : []);
      } else {
        await loadAllCustomers();
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save customer'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (customer) => {
    setEditingId(customer.id);
    setFormData({
      firstName: customer.firstName || '',
      lastName: customer.lastName || '',
      customerCode: customer.customerCode || '',
      phone: customer.phone || '',
      email: customer.email || '',
    });
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setError('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const query = searchLastName.trim();
    if (!query) {
      await loadAllCustomers();
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const results = await customerService.searchByLastName(query);
      setCustomers(Array.isArray(results) ? results : []);
      setIsSearchActive(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to search customers'));
    } finally {
      setLoading(false);
    }
  };

  const handleShowAll = () => {
    setSearchLastName('');
    setSuccess('');
    loadAllCustomers();
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    setError('');
    setSuccess('');
    try {
      const message = await customerService.remove(target.id);
      setSuccess(typeof message === 'string' ? message : 'Customer deleted successfully');
      if (editingId === target.id) {
        handleCancelEdit();
      }
      if (isSearchActive && searchLastName.trim()) {
        const results = await customerService.searchByLastName(searchLastName.trim());
        setCustomers(Array.isArray(results) ? results : []);
      } else {
        await loadAllCustomers();
      }
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          'Cannot delete customer (they may have existing service requests)'
        )
      );
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Customers Management</h1>
          <p className="page-subheading">
            Register customers, search by last name, and inspect service-note history.
          </p>
        </div>
      </div>

      <AlertBanner type="success" message={success} onDismiss={() => setSuccess('')} />
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <div className="grid-split">
        <section className="card" aria-labelledby="customer-form-title">
          <div className="card-header">
            <h2 id="customer-form-title" className="card-title">
              {editingId ? 'Edit Customer' : 'Add Customer'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label htmlFor="firstName" className="form-label">
                First Name<span className="required-mark">*</span>
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                className="form-control"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="e.g., Alice"
                autoComplete="given-name"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="lastName" className="form-label">
                Last Name<span className="required-mark">*</span>
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                className="form-control"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="e.g., Uwimana"
                autoComplete="family-name"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="customerCode" className="form-label">
                Customer Code<span className="required-mark">*</span>
              </label>
              <input
                id="customerCode"
                name="customerCode"
                type="text"
                className="form-control"
                value={formData.customerCode}
                onChange={handleChange}
                placeholder="e.g., CU-00001"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="phone" className="form-label">
                Phone<span className="required-mark">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="form-control"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g., 0780000001"
                autoComplete="tel"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="email" className="form-label">
                Email<span className="required-mark">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g., alice@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Plus size={16} aria-hidden="true" />
                {submitting ? 'Saving...' : editingId ? 'Update Customer' : 'Add Customer'}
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

        <section className="card" aria-labelledby="customers-list-title">
          <div className="card-header">
            <h2 id="customers-list-title" className="card-title">
              Customers ({customers.length})
            </h2>
          </div>

          <search className="toolbar">
            <form
              onSubmit={handleSearch}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', width: '100%' }}
            >
              <div style={{ flex: '1 1 220px' }}>
                <label htmlFor="search-last-name" className="sr-only" style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}>
                  Search by last name
                </label>
                <input
                  id="search-last-name"
                  type="search"
                  className="form-control"
                  value={searchLastName}
                  onChange={(e) => setSearchLastName(e.target.value)}
                  placeholder="Search by last name (e.g., Uwimana)"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                <Search size={16} aria-hidden="true" />
                Search
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleShowAll}>
                Show all
              </button>
            </form>
          </search>

          {loading ? (
            <div className="loading-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading customers...</span>
            </div>
          ) : customers.length === 0 ? (
            <div className="empty-box">
              <p>No customer found</p>
            </div>
          ) : (
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Customers table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <span className="chip">{customer.customerCode}</span>
                      </td>
                      <td>
                        <strong>
                          {customer.firstName} {customer.lastName}
                        </strong>
                      </td>
                      <td>{customer.phone}</td>
                      <td>{customer.email}</td>
                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/customers/${encodeURIComponent(customer.customerCode)}/service-notes`}
                            className="btn btn-outline-blue btn-sm"
                          >
                            <History size={14} aria-hidden="true" />
                            History
                          </Link>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(customer)}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setConfirmDelete(customer)}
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
        title="Delete Customer"
        message={
          confirmDelete
            ? `Are you sure you want to delete customer ${confirmDelete.firstName} ${confirmDelete.lastName} (${confirmDelete.customerCode})?`
            : ''
        }
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
