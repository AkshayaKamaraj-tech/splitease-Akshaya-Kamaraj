import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('Cannot reach the SplitEasy server. Check that the backend is running.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'The request could not be completed.');
  return data;
}

function App() {
  const [days, setDays] = useState(1);
  const [members, setMembers] = useState([]);
  const [currentMember, setCurrentMember] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([request('/people'), request('/expenses')])
      .then(([peopleData, expenseData]) => {
        if (!active) return;
        setMembers(peopleData);
        setExpenses(expenseData);
        setError('');
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function addMember() {
    const name = currentMember.trim();
    if (!name) {
      setError('Enter a name for the new member.');
      return;
    }
    setSaving(true);
    try {
      const person = await request('/people', { method: 'POST', body: JSON.stringify({ name }) });
      setMembers((previous) => [...previous, person].sort((a, b) => a.name.localeCompare(b.name)));
      setCurrentMember('');
      setError('');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeMember() {
    const name = currentMember.trim();
    const person = members.find((member) => member.name.toLowerCase() === name.toLowerCase());
    if (!person) {
      setError('Enter the name of a member on this trip.');
      return;
    }
    setSaving(true);
    try {
      await request(`/people/${person._id}`, { method: 'DELETE' });
      setMembers((previous) => previous.filter((member) => member._id !== person._id));
      setExpenses((previous) => previous.filter((expense) => expense.paidBy !== person.name && !expense.participants?.includes(person.name)));
      if (paidBy === person.name) setPaidBy('');
      setCurrentMember('');
      setError('');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function addExpense() {
    if (!description.trim() || !isNaN(description.trim())) {
      setError('Please enter a valid expense description!');
      return;
    }
    if (!category) {
      setError('Please select an expense category!');
      return;
    }
    if (amount === '' || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter an amount above 0.');
      return;
    }
    if (!paidBy) {
      setError('Please select who paid!');
      return;
    }

    setSaving(true);
    try {
      const expense = await request('/expenses', {
        method: 'POST',
        body: JSON.stringify({
          description: description.trim(),
          amount: Number(amount),
          paidBy,
          category,
          participants: members.map((member) => member.name),
        }),
      });
      setExpenses((previous) => [expense, ...previous]);
      setDescription('');
      setAmount('');
      setPaidBy('');
      setCategory('');
      setError('');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(expense) {
  setEditingExpenseId(expense._id);
  setDescription(expense.description);
  setAmount(String(expense.amount));
  setPaidBy(expense.paidBy);
  setCategory(expense.category || '');
  setError('');
}

async function updateExpense() {
  if (!description.trim()) {
    setError('Please enter an expense description!');
    return;
  }

  if (amount === '' || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    setError('Please enter an amount above 0.');
    return;
  }

  if (!paidBy) {
    setError('Please select who paid!');
    return;
  }

  setSaving(true);

  try {
    const updatedExpense = await request(`/expenses/${editingExpenseId}`, {
      method: 'PUT',
      body: JSON.stringify({
        description: description.trim(),
        amount: Number(amount),
        paidBy,
        category,
      }),
    });

    setExpenses((previous) =>
      previous.map((expense) =>
        expense._id === editingExpenseId ? updatedExpense : expense
      )
    );

    setEditingExpenseId(null);
    setDescription('');
    setAmount('');
    setPaidBy('');
    setCategory('');
    setError('');
  } catch (saveError) {
    setError(saveError.message);
  } finally {
    setSaving(false);
  }
}

function cancelEditing() {
  setEditingExpenseId(null);
  setDescription('');
  setAmount('');
  setPaidBy('');
  setCategory('');
  setError('');
}

  async function deleteExpense(id) {
    setSaving(true);
    try {
      await request(`/expenses/${id}`, { method: 'DELETE' });
      setExpenses((previous) => previous.filter((expense) => expense._id !== id));
      setError('');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  const totalExpenses = useMemo(() => expenses.reduce((total, expense) => total + expense.amount, 0), [expenses]);
  const activeNames = members.map((member) => member.name);

  if (loading) {
    return <main className="app-container"><p role="status">Loading your trip…</p></main>;
  }

  return (
    <div className="app-container">
      <div className="header">
        <div className="title-sparkles"><span>✦</span><span>✧</span><span>⋆</span><span>✦</span><span>✧</span><span>⋆</span><span>✦</span><span>✧</span></div>
        <h1 className="app-title">SplitEasy</h1>
        <p className="app-tagline">Every trip. Every expense. Easily split.</p>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      <div className="trip-section">
        <h2 className="section-title">Trip Details</h2>
        <p>Number of days: {days}</p>
        <button onClick={() => setDays(days + 1)}>Add a Day</button>
        <button onClick={() => setDays(Math.max(0, days - 1))}>Remove a Day from the Trip</button>
      </div>

      <div className="members-section">
        <h2 className="section-title">Manage Members</h2>
        <input type="text" placeholder="Enter member name" value={currentMember} onChange={(event) => setCurrentMember(event.target.value)} />
        <div className="member-buttons">
          <button onClick={addMember} disabled={saving}>Add Member</button>
          <button onClick={removeMember} disabled={saving}>Remove Member</button>
        </div>
        <h3>Members</h3>
        {members.map((member) => <p key={member._id} className="member-name">{member.name}</p>)}
        {!members.length && <p className="member-name">No members yet. Add someone to get started.</p>}
      </div>

      <div className="add-expense-section">
        <h2 className="section-title">Add Expense</h2>
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Select Category</option>
          <option value="Food">🍔 Food</option>
          <option value="Transport">🚕 Transport</option>
          <option value="Accommodation">🏨 Accommodation</option>
          <option value="Shopping">🛍️ Shopping</option>
          <option value="Entertainment">🎉 Entertainment</option>
          <option value="Other">📦 Other</option>
        </select>
        <input type="text" placeholder="Enter expense details" value={description} onChange={(event) => setDescription(event.target.value)} />
        <input type="number" min="0.01" step="0.01" placeholder="Enter amount paid" value={amount} onChange={(event) => setAmount(event.target.value)} />
        <select value={paidBy} onChange={(event) => setPaidBy(event.target.value)}>
          <option value="">Who paid?</option>
          {activeNames.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <button
  className="add-expense-btn"
  onClick={editingExpenseId ? updateExpense : addExpense}
  disabled={saving || !members.length}
>
  {editingExpenseId ? 'Update Expense' : 'Add Expense'}
</button>

{editingExpenseId && (
  <button onClick={cancelEditing} disabled={saving}>
    Cancel
  </button>
)}
      </div>

      <div className="expenses-section">
        <h2 className="section-title">Expense List</h2>
        {expenses.map((expense) => (
          <div className="expense-item" key={expense._id}>
            <h3>{expense.description}</h3>
            <p>Amount: ₹{Number(expense.amount).toFixed(2)}</p>
            <p>Paid By: {expense.paidBy}</p>
            {expense.category && <p>Category: {expense.category}</p>}
            {expense.date && <p>Date: {new Date(expense.date).toLocaleDateString()}</p>}
            <button
  onClick={() => startEditing(expense)}
  disabled={saving}
>
  Edit
</button>

<button
  className="delete-btn"
  onClick={() => deleteExpense(expense._id)}
  disabled={saving}
>
  Delete
</button>
          </div>
        ))}
        {!expenses.length && <p className="member-name">No expenses yet.</p>}
      </div>

      {members.map((member) => {
        const paid = expenses.filter((expense) => expense.paidBy === member.name).reduce((sum, expense) => sum + expense.amount, 0);
        const share = expenses.filter((expense) => (expense.participants?.length ? expense.participants : activeNames).includes(member.name))
          .reduce((sum, expense) => sum + expense.amount / (expense.participants?.length || activeNames.length || 1), 0);
        const balance = paid - share;
        return <div className="member-card" key={member._id}>
          <h3>{member.name}</h3>
          <p>Amount Paid: ₹{paid.toFixed(2)}</p>
          <p>Balance: ₹{balance.toFixed(2)} {balance > 0 ? '(Gets back)' : balance < 0 ? '(Owes)' : '(Settled)'}</p>
        </div>;
      })}
      <h4 className="summary-text">Total Expenses: ₹{totalExpenses.toFixed(2)}</h4>
    </div>
  );
}

export default App;
