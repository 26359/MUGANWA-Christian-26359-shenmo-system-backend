import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Monitor } from 'lucide-react';
import agentService from '../services/agentService';
import skillService from '../services/skillService';
import counterService from '../services/counterService';
import customerService from '../services/customerService';
import { extractErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

export default function AgentDetailPage() {
  const { id } = useParams();

  const [agent, setAgent] = useState(null);
  const [assignedCustomers, setAssignedCustomers] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [freeCounters, setFreeCounters] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [selectedCounterNumber, setSelectedCounterNumber] = useState('');

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);
  const [changingCounter, setChangingCounter] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const agentData = await agentService.getById(id);
      setAgent(agentData);

      const [customersData, skillsData, countersData] = await Promise.all([
        customerService.getOfAgent(id),
        skillService.getAll(),
        counterService.getFree(),
      ]);

      setAssignedCustomers(Array.isArray(customersData) ? customersData : []);
      const skillsList = Array.isArray(skillsData) ? skillsData : [];
      setAllSkills(skillsList);
      const freeList = Array.isArray(countersData) ? countersData : [];
      setFreeCounters(freeList);

      setSelectedSkillId((prev) =>
        skillsList.some((s) => s.id === prev) ? prev : skillsList[0]?.id || ''
      );
      setSelectedCounterNumber((prev) =>
        freeList.some((c) => String(c.counterNumber) === String(prev))
          ? prev
          : freeList[0]
          ? String(freeList[0].counterNumber)
          : ''
      );
    } catch (err) {
      setAgent(null);
      setLoadError(extractErrorMessage(err, 'Failed to load agent details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!selectedSkillId) {
      setActionError('Please select a skill.');
      return;
    }

    setAddingSkill(true);
    setActionError('');
    setActionSuccess('');
    try {
      const message = await agentService.addSkill(id, selectedSkillId);
      setActionSuccess(typeof message === 'string' ? message : 'Skill added to the agent');
      await loadData();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to add skill to agent'));
    } finally {
      setAddingSkill(false);
    }
  };

  const handleChangeCounter = async (e) => {
    e.preventDefault();
    if (!selectedCounterNumber) {
      setActionError('Please select a free counter.');
      return;
    }

    setChangingCounter(true);
    setActionError('');
    setActionSuccess('');
    try {
      const message = await agentService.changeCounter(id, Number(selectedCounterNumber));
      setActionSuccess(typeof message === 'string' ? message : 'Counter changed successfully');
      await loadData();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to change counter'));
    } finally {
      setChangingCounter(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-heading">
            {agent ? `${agent.firstName} ${agent.lastName}` : 'Agent Details'}
          </h1>
          <p className="page-subheading">
            Inspect agent profile, assign skills, reassign counters, and view assigned customers.
          </p>
        </div>
        <Link to="/agents" className="btn btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to agents
        </Link>
      </div>

      <AlertBanner type="error" message={loadError} />
      <AlertBanner type="success" message={actionSuccess} onDismiss={() => setActionSuccess('')} />
      <AlertBanner type="error" message={actionError} onDismiss={() => setActionError('')} />

      {loading ? (
        <div className="card loading-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <span>Loading agent details...</span>
        </div>
      ) : !agent ? (
        <div className="card empty-box">
          <p>{loadError || 'Agent not found.'}</p>
          <Link to="/agents" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Back to agents
          </Link>
        </div>
      ) : (
        <>
          <section className="card" aria-labelledby="agent-info-title">
            <div className="card-header">
              <h2 id="agent-info-title" className="card-title">
                Agent Information
              </h2>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">First Name</div>
                <div className="detail-value">{agent.firstName}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Last Name</div>
                <div className="detail-value">{agent.lastName}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Email</div>
                <div className="detail-value">{agent.email}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Assigned Counter</div>
                <div className="detail-value">
                  {agent.counter
                    ? `Counter #${agent.counter.counterNumber} (${agent.counter.name})`
                    : 'Unassigned'}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <div className="detail-label" style={{ marginBottom: '0.45rem' }}>
                Assigned Skills
              </div>
              {Array.isArray(agent.skills) && agent.skills.length > 0 ? (
                <div className="chip-list">
                  {agent.skills.map((skill) => (
                    <span key={skill.id} className="chip">
                      {skill.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>No skills assigned yet.</p>
              )}
            </div>
          </section>

          <div className="grid-2" style={{ marginTop: '1.25rem' }}>
            <section className="card" aria-labelledby="assign-skill-title">
              <div className="card-header">
                <h2 id="assign-skill-title" className="card-title">
                  Assign Skill to Agent
                </h2>
              </div>

              <form onSubmit={handleAddSkill} className="form-stack">
                <div className="form-field">
                  <label htmlFor="select-skill" className="form-label">
                    Select Skill
                  </label>
                  <select
                    id="select-skill"
                    className="form-control"
                    value={selectedSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    disabled={allSkills.length === 0}
                  >
                    {allSkills.length === 0 ? (
                      <option value="">No skills available</option>
                    ) : (
                      allSkills.map((skill) => (
                        <option key={skill.id} value={skill.id}>
                          {skill.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={addingSkill || !selectedSkillId}
                  >
                    <Award size={16} aria-hidden="true" />
                    {addingSkill ? 'Adding...' : 'Add skill'}
                  </button>
                </div>
              </form>
            </section>

            <section className="card" aria-labelledby="change-counter-title">
              <div className="card-header">
                <h2 id="change-counter-title" className="card-title">
                  Change Counter
                </h2>
              </div>

              <form onSubmit={handleChangeCounter} className="form-stack">
                <div className="form-field">
                  <label htmlFor="select-counter" className="form-label">
                    Select Free Counter
                  </label>
                  <select
                    id="select-counter"
                    className="form-control"
                    value={selectedCounterNumber}
                    onChange={(e) => setSelectedCounterNumber(e.target.value)}
                    disabled={freeCounters.length === 0}
                  >
                    {freeCounters.length === 0 ? (
                      <option value="">No free counters available</option>
                    ) : (
                      freeCounters.map((counter) => (
                        <option key={counter.id} value={counter.counterNumber}>
                          Counter #{counter.counterNumber} — {counter.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={changingCounter || !selectedCounterNumber}
                  >
                    <Monitor size={16} aria-hidden="true" />
                    {changingCounter ? 'Updating...' : 'Change counter'}
                  </button>
                </div>
              </form>
            </section>
          </div>

          <section className="card" style={{ marginTop: '1.25rem' }} aria-labelledby="agent-customers-title">
            <div className="card-header">
              <h2 id="agent-customers-title" className="card-title">
                Customers Assigned to This Agent ({assignedCustomers.length})
              </h2>
            </div>

            {assignedCustomers.length === 0 ? (
              <div className="empty-box">
                <p>No customers are currently assigned to this agent.</p>
              </div>
            ) : (
              <div
                className="table-wrapper"
                tabIndex={0}
                role="region"
                aria-label="Assigned customers table"
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Customer Code</th>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>History</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignedCustomers.map((customer) => (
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
                          <Link
                            to={`/customers/${encodeURIComponent(customer.customerCode)}/service-notes`}
                            className="btn btn-outline-blue btn-sm"
                          >
                            Service Notes
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
