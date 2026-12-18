import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import customerService from '../services/customerService';
import agentService from '../services/agentService';
import serviceRequestService from '../services/serviceRequestService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

export default function ServiceRequestFormPage() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [formData, setFormData] = useState({
    customerId: '',
    agentId: '',
    requestDate: '',
    subject: '',
  });

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      setLoadingOptions(true);
      setError('');
      try {
        const [customerList, agentList] = await Promise.all([
          customerService.getAll(),
          agentService.getAll(),
        ]);

        if (!active) return;
        const custArr = Array.isArray(customerList) ? customerList : [];
        const agentArr = Array.isArray(agentList) ? agentList : [];
        setCustomers(custArr);
        setAgents(agentArr);

        setFormData((prev) => ({
          ...prev,
          customerId: custArr[0]?.id || '',
          agentId: agentArr[0]?.id || '',
        }));
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Failed to load customers and agents'));
      } finally {
        if (active) setLoadingOptions(false);
      }
    }

    loadOptions();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerId || !formData.agentId || !formData.requestDate || !formData.subject.trim()) {
      setError('Customer, agent, request date, and subject are required.');
      return;
    }

    const payload = {
      requestDate: formData.requestDate,
      subject: formData.subject.trim(),
      customer: { id: formData.customerId },
      agent: { id: formData.agentId },
    };

    setSubmitting(true);
    setError('');
    try {
      const message = await serviceRequestService.create(payload);
      navigate('/service-requests', {
        state: {
          successMessage:
            typeof message === 'string' ? message : 'Service request saved successfully',
        },
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create service request'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Create Service Request</h1>
          <p className="page-subheading">
            New requests are automatically assigned OPENED status by the backend.
          </p>
        </div>
        <Link to="/service-requests" className="btn btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to service requests
        </Link>
      </div>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <section className="card" style={{ maxWidth: '720px' }}>
        <div className="card-header">
          <h2 className="card-title">Request Details</h2>
        </div>

        {loadingOptions ? (
          <div className="loading-box" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Loading customers and agents...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="customerId" className="form-label">
                  Customer<span className="required-mark">*</span>
                </label>
                <select
                  id="customerId"
                  name="customerId"
                  className="form-control"
                  value={formData.customerId}
                  onChange={handleChange}
                  required
                >
                  {customers.length === 0 ? (
                    <option value="">No customers available</option>
                  ) : (
                    customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.firstName} {customer.lastName} ({customer.customerCode})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="agentId" className="form-label">
                  Agent<span className="required-mark">*</span>
                </label>
                <select
                  id="agentId"
                  name="agentId"
                  className="form-control"
                  value={formData.agentId}
                  onChange={handleChange}
                  required
                >
                  {agents.length === 0 ? (
                    <option value="">No agents available</option>
                  ) : (
                    agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.firstName} {agent.lastName}
                        {agent.counter ? ` (Counter #${agent.counter.counterNumber})` : ''}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="requestDate" className="form-label">
                Request Date<span className="required-mark">*</span>
              </label>
              <input
                id="requestDate"
                name="requestDate"
                type="date"
                className="form-control"
                value={formData.requestDate}
                onChange={handleChange}
                aria-describedby="requestDate-hint"
                required
              />
              <span id="requestDate-hint" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Must not be in the past, and the selected agent cannot already have an active request on this date.
              </span>
            </div>

            <div className="form-field">
              <label htmlFor="subject" className="form-label">
                Subject<span className="required-mark">*</span>
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                className="form-control"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Describe the customer issue or inquiry"
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || customers.length === 0 || agents.length === 0}
              >
                <Send size={16} aria-hidden="true" />
                {submitting ? 'Submitting...' : 'Create Service Request'}
              </button>
              <Link to="/service-requests" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
