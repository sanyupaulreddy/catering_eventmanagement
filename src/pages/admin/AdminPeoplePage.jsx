import React, { useState } from 'react';
import { Plus, Shield, Trash2 } from 'lucide-react';
import { adminPeopleApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { money } from '../../utils/format';
import { DataTable, Field, LoadingState, Modal, PageHeader, Pill } from '../../components/common/UI';

export default function AdminPeoplePage() {
  const { showToast } = useToast();
  const { data, loading, reload } = useAsync(async () => {
    const [staff, customers, logs] = await Promise.all([
      adminPeopleApi.listStaff(),
      adminPeopleApi.listCustomers(),
      adminPeopleApi.listAuditLogs(),
    ]);
    return { staff, customers, logs };
  }, []);

  const [staffModal, setStaffModal] = useState(false);
  const [form, setForm] = useState({ name: '', role: '', phone: '', email: '' });

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      await adminPeopleApi.createStaff(form);
      showToast('Staff member added');
      setStaffModal(false);
      setForm({ name: '', role: '', phone: '', email: '' });
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteStaff = async (id) => {
    try {
      await adminPeopleApi.deleteStaff(id);
      showToast('Staff member removed');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Customers, Staff & Audit Trail"
        description="Manage operations team members, review customer records, and inspect administrative audit logs."
      />

      {loading ? (
        <LoadingState text="Loading staff, customers, and audit logs..." />
      ) : (
        <>
          <div className="split-grid">
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Staff Directory</h2>
                  <p>Assign team members inside event workspaces.</p>
                </div>
                <button type="button" className="primary-btn compact-btn" onClick={() => setStaffModal(true)}>
                  <Plus size={15} /> Add Staff
                </button>
              </div>
              <div className="staff-list">
                {(data?.staff || []).map((s) => (
                  <div className="staff-row" key={s._id}>
                    <div className="avatar staff-avatar">{s.name[0]}</div>
                    <div>
                      <b>{s.name}</b>
                      <small>{s.role} · {s.phone}</small>
                    </div>
                    <button type="button" className="icon-btn danger-icon" onClick={() => handleDeleteStaff(s._id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Customer Directory</h2>
                  <p>Customers synced from enquiries and bookings.</p>
                </div>
              </div>
              <div className="staff-list">
                {(data?.customers || []).map((c) => (
                  <div className="staff-row" key={c._id}>
                    <div className="avatar staff-avatar">{c.name[0]}</div>
                    <div>
                      <b>{c.name}</b>
                      <small>{c.phone} · {c.enquiriesCount} enq · {c.bookingsCount} booking(s)</small>
                    </div>
                    <b>{money(c.totalSpent)}</b>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2><Shield size={15} style={{ verticalAlign: 'middle' }} /> Recent Security &amp; Operations Audit Logs</h2>
                <p>Tracks admin logins, catalog edits, booking confirmations, holds, and payments.</p>
              </div>
            </div>
            <DataTable
              headers={['Timestamp', 'Actor', 'Action', 'Resource']}
              rows={(data?.logs || []).slice(0, 20).map((log) => (
                <tr key={log._id}>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                  <td>
                    <Pill tone="gray">{log.actorType}</Pill> {log.actorEmail || log.actorId || ''}
                  </td>
                  <td><b>{log.action}</b></td>
                  <td>{log.resourceType}</td>
                </tr>
              ))}
            />
          </section>
        </>
      )}

      {staffModal && (
        <Modal title="Add Staff Member" onClose={() => setStaffModal(false)}>
          <form className="form-grid" onSubmit={handleAddStaff}>
            <Field label="Full Name *">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Role *">
              <input
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. Event Supervisor"
                required
              />
            </Field>
            <Field label="Phone *">
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </Field>
            <Field label="Email">
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={() => setStaffModal(false)}>Cancel</button>
              <button type="submit" className="primary-btn">Save Staff</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
