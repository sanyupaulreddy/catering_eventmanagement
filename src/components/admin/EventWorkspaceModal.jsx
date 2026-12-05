import React, { useState } from 'react';
import { ClipboardList, IndianRupee, MessageSquare, Plus, Trash2, Users, Wallet } from 'lucide-react';
import { adminPeopleApi, eventApi, paymentApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { formatDateReadable, formatTime12h, money } from '../../utils/format';
import { LoadingState, Modal, Pill } from '../common/UI';

const TASK_CATEGORIES = ['Ingredient', 'Equipment', 'Preparation', 'TransportSetup'];
const PROC_STATUSES = ['Pending', 'Ordered', 'Procured', 'Ready', 'N/A'];
const EXPENSE_CATEGORIES = ['Ingredients', 'Equipment', 'Staffing', 'Transport', 'Decor', 'Utilities', 'Other'];

export default function EventWorkspaceModal({ eventId, onClose, onUpdated }) {
  const { showToast } = useToast();
  const { data, loading, reload } = useAsync(async () => {
    const [workspace, staffList] = await Promise.all([
      eventApi.getWorkspace(eventId),
      adminPeopleApi.listStaff(),
    ]);
    return { workspace, staffList };
  }, [eventId]);

  const [newTask, setNewTask] = useState({
    category: 'Ingredient',
    label: '',
    quantity: '',
    procurementStatus: 'Pending',
  });
  const [newExpense, setNewExpense] = useState({
    description: '',
    category: 'Ingredients',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [manualPay, setManualPay] = useState({ amount: '', method: 'Bank Transfer', type: 'Final' });

  const ws = data?.workspace;
  const ev = ws?.event;
  const staffList = data?.staffList || [];

  const handleStatusChange = async (status) => {
    try {
      await eventApi.updateStatus(eventId, status);
      showToast(`Event marked ${status}`);
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleStaff = async (memberId, checked) => {
    const currentIds = (ev.assignedStaff || []).map((s) => String(s.staffId));
    const nextIds = checked
      ? [...new Set([...currentIds, String(memberId)])]
      : currentIds.filter((id) => id !== String(memberId));
    try {
      await eventApi.assignStaff(eventId, nextIds);
      showToast('Staff assignment updated');
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.label.trim()) return;
    try {
      await eventApi.addTask(eventId, newTask);
      setNewTask({ ...newTask, label: '', quantity: '' });
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleTask = async (t, patch) => {
    try {
      await eventApi.updateTask(eventId, t._id, patch);
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await eventApi.deleteTask(eventId, taskId);
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!newExpense.description.trim() || Number(newExpense.amount) <= 0) return;
    try {
      await eventApi.addExpense(eventId, { ...newExpense, amount: Number(newExpense.amount) });
      setNewExpense({ ...newExpense, description: '', amount: '' });
      showToast('Expense recorded');
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await eventApi.deleteExpense(eventId, expenseId);
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!ev?.bookingId?._id || Number(manualPay.amount) <= 0) return;
    try {
      await paymentApi.recordManual({
        bookingId: ev.bookingId._id,
        amount: Number(manualPay.amount),
        method: manualPay.method,
        type: manualPay.type,
      });
      setManualPay({ amount: '', method: 'Bank Transfer', type: 'Final' });
      showToast('Payment recorded in ledger');
      await reload();
      onUpdated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Modal title={ev ? `Event Workspace — ${ev.eventRef}` : 'Event Workspace'} onClose={onClose} wide>
      {loading || !ws ? (
        <LoadingState text="Loading event operations workspace..." />
      ) : (
        <div className="workspace-content">
          {/* A. Event Information */}
          <div className="workspace-summary">
            <div><span>EVENT</span><b>{ev.title}</b></div>
            <div><span>CUSTOMER</span><b>{ev.customerId?.name} ({ev.customerId?.phone})</b></div>
            <div><span>VENUE &amp; HALL</span><b>{ev.venueId?.name} · {ev.spaceName}</b></div>
            <div><span>DATE &amp; WINDOW</span><b>{formatDateReadable(ev.date)} · {formatTime12h(ev.startTime)}–{formatTime12h(ev.endTime)}</b></div>
            <div><span>GUESTS &amp; PACKAGE</span><b>{ev.guests} guests · {ev.confirmedPackage || 'Custom Menu'}</b></div>
            <div>
              <span>OPERATIONAL STATUS</span>
              <select
                className="status-select"
                value={ev.status}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                {['Scheduled', 'InProgress', 'Completed', 'Cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {ev.confirmedMenu?.length > 0 && (
            <div className="confirmed-menu-strip">
              <b>Confirmed Dishes:</b> {ev.confirmedMenu.join(', ')}
            </div>
          )}

          {/* B. Staff Assignment */}
          <section className="workspace-section">
            <h4><Users size={17} /> Staff Assignment ({ev.assignedStaff?.length || 0} assigned)</h4>
            <div className="staff-checks">
              {staffList.map((s) => {
                const checked = (ev.assignedStaff || []).some((a) => String(a.staffId) === String(s._id));
                return (
                  <label key={s._id}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => toggleStaff(s._id, e.target.checked)}
                    />
                    <span>
                      {s.name}
                      <small>{s.role} · {s.phone}</small>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* C. Procurement & Preparation */}
          <section className="workspace-section">
            <h4><ClipboardList size={17} /> Procurement, Equipment &amp; Preparation Checklist</h4>
            {(ws.tasks || []).map((t) => (
              <div className="task-row" key={t._id}>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={(e) => handleToggleTask(t, { done: e.target.checked })}
                />
                <Pill tone="gray">{t.category}</Pill>
                <span className={t.done ? 'done' : ''}>
                  {t.label} {t.quantity ? `(${t.quantity})` : ''}
                </span>
                <select
                  className="status-select"
                  value={t.procurementStatus}
                  onChange={(e) => handleToggleTask(t, { procurementStatus: e.target.value })}
                >
                  {PROC_STATUSES.map((ps) => (
                    <option key={ps} value={ps}>{ps}</option>
                  ))}
                </select>
                <button type="button" className="icon-btn danger-icon" onClick={() => handleDeleteTask(t._id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            <form className="inline-add wrap-mobile" onSubmit={handleAddTask}>
              <select
                value={newTask.category}
                onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
              >
                {TASK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                placeholder="Task or ingredient/equipment item..."
                value={newTask.label}
                onChange={(e) => setNewTask({ ...newTask, label: e.target.value })}
                required
              />
              <input
                placeholder="Qty (e.g. 25 kg)"
                value={newTask.quantity}
                onChange={(e) => setNewTask({ ...newTask, quantity: e.target.value })}
              />
              <button type="submit" className="small-btn"><Plus size={14} /> Add</button>
            </form>
          </section>

          {/* D. Expenses */}
          <section className="workspace-section">
            <h4><IndianRupee size={17} /> Event Expenses</h4>
            {(ws.expenses || []).map((x) => (
              <div className="expense-row" key={x._id}>
                <span>
                  <Pill tone="gray">{x.category}</Pill> {x.description} <small>({x.date})</small>
                </span>
                <div className="actions">
                  <b>{money(x.amount)}</b>
                  <button type="button" className="icon-btn danger-icon" onClick={() => handleDeleteExpense(x._id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
            <form className="inline-add wrap-mobile" onSubmit={handleAddExpense}>
              <select
                value={newExpense.category}
                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                placeholder="Expense description"
                value={newExpense.description}
                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                required
              />
              <input
                type="number"
                min="1"
                placeholder="₹ amount"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                required
              />
              <input
                type="date"
                value={newExpense.date}
                onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
              />
              <button type="submit" className="small-btn"><Plus size={14} /> Add</button>
            </form>
            <div className="expense-total">
              <span>Total recorded event expenses</span>
              <b>{money(ws.financials.totalExpenses)}</b>
            </div>
          </section>

          {/* E. Final Payment Ledger */}
          <section className="workspace-section">
            <h4><Wallet size={17} /> Final Payment Ledger</h4>
            <div className="qt-totals">
              <div><span>Total Quotation</span><b>{money(ws.financials.totalQuotation)}</b></div>
              <div><span>Advance Received</span><b>{money(ws.financials.advanceReceived)}</b></div>
              <div><span>Additional / Final</span><b>{money(ws.financials.additionalAndFinal)}</b></div>
              <div><span>Outstanding Balance</span><strong>{money(ws.financials.outstandingBalance)}</strong></div>
            </div>
            <form className="inline-add wrap-mobile" onSubmit={handleRecordPayment}>
              <select value={manualPay.type} onChange={(e) => setManualPay({ ...manualPay, type: e.target.value })}>
                <option value="Advance">Advance</option>
                <option value="Additional">Additional</option>
                <option value="Final">Final</option>
              </select>
              <select value={manualPay.method} onChange={(e) => setManualPay({ ...manualPay, method: e.target.value })}>
                <option>Bank Transfer</option>
                <option>UPI</option>
                <option>Cash</option>
                <option>Card</option>
              </select>
              <input
                type="number"
                min="1"
                placeholder="Record amount ₹"
                value={manualPay.amount}
                onChange={(e) => setManualPay({ ...manualPay, amount: e.target.value })}
                required
              />
              <button type="submit" className="small-btn green-btn">Record Payment</button>
            </form>
          </section>

          {/* F. Customer Feedback */}
          <section className="workspace-section">
            <h4><MessageSquare size={17} /> Customer Feedback</h4>
            {ws.feedback ? (
              <div className="feedback-view">
                <b>{'★'.repeat(ws.feedback.rating)}{'☆'.repeat(5 - ws.feedback.rating)} ({ws.feedback.rating}/5)</b>
                <p>{ws.feedback.comment}</p>
              </div>
            ) : (
              <p className="muted">
                {ev.status === 'Completed'
                  ? 'Event is completed. Customer can submit feedback using their booking reference on the public Feedback page.'
                  : 'Feedback unlocks automatically once this event is marked Completed.'}
              </p>
            )}
          </section>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>Close Workspace</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
