import { useEffect, useState } from 'react';
import './App.css';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}, token = null) {
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Cannot reach the SplitEasy server. Check that the backend is running.');
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && token) {
    localStorage.removeItem('spliteasy_token');
    localStorage.removeItem('spliteasy_user');
    window.dispatchEvent(new Event('spliteasy:logout'));
  }

  if (!response.ok) {
    throw new Error(data.message || 'The request could not be completed.');
  }

  return data;
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('spliteasy_token'));
  const [user, setUser] = useState(null);

  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [groupMembers, setGroupMembers] = useState('');

  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [category, setCategory] = useState('');
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settlementResult, setSettlementResult] = useState(null);
  const [settlementAttempt, setSettlementAttempt] = useState(0);

  // Reload the server's calculation whenever the selected group's expenses change.
  useEffect(() => {
    if (!selectedGroup || !token) return;
    const controller = new AbortController();
    request(`/groups/${selectedGroup._id}/settlements`, { signal: controller.signal }, token)
      .then(data => {
        if (!controller.signal.aborted) {
          setSettlementResult({ groupId: selectedGroup._id, expenses, data });
        }
      })
      .catch(loadError => {
        if (!controller.signal.aborted) {
          setSettlementResult({ groupId: selectedGroup._id, expenses, error: loadError.message });
        }
      });
    return () => controller.abort();
  }, [selectedGroup, expenses, token, settlementAttempt]);

  const currentSettlement = settlementResult?.groupId === selectedGroup?._id &&
    settlementResult?.expenses === expenses ? settlementResult : null;

  // Handle automatic logout after an unauthorized response.
  useEffect(() => {
    function handleLogout() {
      setToken(null);
      setUser(null);
      setGroups([]);
      setSelectedGroup(null);
      setExpenses([]);
      setError('Your session has expired. Please log in again.');
    }

    window.addEventListener('spliteasy:logout', handleLogout);

    return () => {
      window.removeEventListener('spliteasy:logout', handleLogout);
    };
  }, []);

  // Verify an existing login session.
  useEffect(() => {
    let active = true;

    async function checkSession() {
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const data = await request('/auth/me', {}, token);

        if (!active) return;

        setUser(data.user);

        const groupData = await request('/groups', {}, token);

        if (active) {
          setGroups(groupData);
          setError('');
        }
      } catch (loadError) {
        if (active && localStorage.getItem('spliteasy_token')) {
          setError(loadError.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, [token]);

  // Login or register.
  async function handleAuth(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';

      const body =
        authMode === 'login'
          ? { email: authEmail, password: authPassword }
          : { name: authName, email: authEmail, password: authPassword };

      const data = await request(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      localStorage.setItem('spliteasy_token', data.token);
      localStorage.setItem('spliteasy_user', JSON.stringify(data.user));

      setUser(data.user);
      setToken(data.token);
      setAuthPassword('');
      setError('');
    } catch (authError) {
      setError(authError.message);
    } finally {
      setSaving(false);
    }
  }

  function logout() {
    localStorage.removeItem('spliteasy_token');
    localStorage.removeItem('spliteasy_user');

    setToken(null);
    setUser(null);
    setGroups([]);
    setSelectedGroup(null);
    setExpenses([]);
    setError('');
  }

  // Create a new group.
  async function createGroup(event) {
    event.preventDefault();

    const members = groupMembers
      .split(',')
      .map((member) => member.trim())
      .filter(Boolean);

    if (!groupName.trim()) {
      setError('Enter a group name.');
      return;
    }

    if (members.length < 2 || members.length > 6) {
      setError('Enter between 2 and 6 group members.');
      return;
    }

    setSaving(true);

    try {
      const data = await request(
        '/groups',
        {
          method: 'POST',
          body: JSON.stringify({
            name: groupName.trim(),
            members,
          }),
        },
        token
      );

      setGroups((previous) => [data.group, ...previous]);
      setGroupName('');
      setGroupMembers('');
      setError('');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  // Open a group and load its expenses.
  async function openGroup(group) {
    setSaving(true);

    try {
      const data = await request(
        `/groups/${group._id}/expenses`,
        {},
        token
      );

      setSelectedGroup(group);
      setExpenses(data);
      setPaidBy('');
      setError('');
      setEditingExpenseId(null);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setSaving(false);
    }
  }

  // Delete a group.
  async function deleteGroup(id) {
    if (!window.confirm('Delete this group and all its expenses?')) return;

    setSaving(true);

    try {
      await request(`/groups/${id}`, { method: 'DELETE' }, token);

      setGroups((previous) => previous.filter((group) => group._id !== id));
      setError('');
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setSaving(false);
    }
  }

  // Add or update an expense.
  async function saveExpense() {
    if (!description.trim()) {
      setError('Please enter an expense description.');
      return;
    }

    if (!category) {
      setError('Please select an expense category.');
      return;
    }

    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter an amount above 0.');
      return;
    }

    if (!paidBy) {
      setError('Please select who paid.');
      return;
    }

    setSaving(true);

    const expenseData = {
      description: description.trim(),
      amount: Number(amount),
      paidBy,
      category,
      participants: selectedGroup.members,
    };

    try {
      if (editingExpenseId) {
        const data = await request(
          `/groups/${selectedGroup._id}/expenses/${editingExpenseId}`,
          {
            method: 'PUT',
            body: JSON.stringify(expenseData),
          },
          token
        );

        setExpenses((previous) =>
          previous.map((expense) =>
            expense._id === editingExpenseId ? data.expense : expense
          )
        );
      } else {
        const data = await request(
          `/groups/${selectedGroup._id}/expenses`,
          {
            method: 'POST',
            body: JSON.stringify(expenseData),
          },
          token
        );

        setExpenses((previous) => [data.expense, ...previous]);
      }

      clearExpenseForm();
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

  function clearExpenseForm() {
    setEditingExpenseId(null);
    setDescription('');
    setAmount('');
    setPaidBy('');
    setCategory('');
  }

  // Delete an expense.
  async function deleteExpense(id) {
    setSaving(true);

    try {
      await request(
        `/groups/${selectedGroup._id}/expenses/${id}`,
        { method: 'DELETE' },
        token
      );

      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== id)
      );

      if (editingExpenseId === id) clearExpenseForm();

      setError('');
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="app-container">
        <p role="status">Loading SplitEasy…</p>
      </main>
    );
  }

  // Login and registration screen.
  if (!user || !token) {
    return (
      <div className="app-container">
        <header className="hero-header">
          <div className="hero-brand">
            <span className="hero-plane" aria-hidden="true">✈</span>
            <div>
              <h1 className="app-title">SplitEasy</h1>
              <p className="app-tagline">Travel · Split · Enjoy</p>
            </div>
          </div>
        </header>

        {error && <p className="error-message" role="alert">{error}</p>}

        <div className="trip-section">
          <h2 className="section-title">
            {authMode === 'login' ? 'Welcome Back!' : 'Create Your Account'}
          </h2>

          <form onSubmit={handleAuth}>
            {authMode === 'register' && (
              <input
                type="text"
                placeholder="Your name"
                value={authName}
                onChange={(event) => setAuthName(event.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email address"
              value={authEmail}
              onChange={(event) => setAuthEmail(event.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password (minimum 6 characters)"
              value={authPassword}
              onChange={(event) => setAuthPassword(event.target.value)}
              minLength={6}
              required
            />

            <button type="submit" disabled={saving}>
              {saving
                ? 'Please wait…'
                : authMode === 'login'
                  ? 'Login'
                  : 'Register'}
            </button>
          </form>

          <p>
            {authMode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}

            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setError('');
              }}
            >
              {authMode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Group dashboard and expense screen.
  return (
    <div className="app-container">
      <div className="header">
        <div className="title-sparkles">
          <span>✦</span><span>✧</span><span>⋆</span>
        </div>

        <h1 className="app-title">SplitEasy</h1>
        <p className="app-tagline">Every trip. Every expense. Easily split.</p>

        <p>Welcome, {user.name}!</p>
        <button onClick={logout}>Logout</button>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      {saving && <p role="status">Working on your request…</p>}

      {!selectedGroup ? (<>
  <section className="dashboard-section">
    <div className="dashboard-heading">
      <div>
        <p className="welcome-small">YOUR TRAVEL COLLECTION</p>
        <h2 className="section-title">✈ My Groups</h2>
        <p className="dashboard-subtitle">
          All your adventures, together in one place.
        </p>
      </div>

      <div className="group-count">
        <span>{groups.length}</span>
        <small>{groups.length === 1 ? 'Trip' : 'Trips'}</small>
      </div>
    </div>

    <div className="group-grid">
      {groups.map((group, index) => (
        <article className="group-card" key={group._id}>
          <div className={`group-card-art group-art-${index % 3}`}>
            <span className="group-art-icon">
              {['✈', '☁', '🌍'][index % 3]}
            </span>
            <span className="group-art-sparkle">✦</span>
            <span className="group-art-heart">♡</span>
          </div>

          <div className="group-card-content">
            <h3>{group.name}</h3>

            <p className="group-card-members">
              ♡ {group.members.length} members
            </p>

            <div className="group-card-footer">
              <button
                className="open-group-btn"
                onClick={() => openGroup(group)}
                disabled={saving}
              >
                Explore Trip →
              </button>

              <button
                className="delete-btn group-delete-btn"
                onClick={() => deleteGroup(group._id)}
                disabled={saving}
                aria-label={`Delete ${group.name}`}
                title="Delete group"
              >
                ✕
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>

    {!groups.length && (
      <div className="empty-groups">
        <span>✈</span>
        <h3>Your adventures start here!</h3>
        <p>Create your first group and start splitting expenses.</p>
      </div>
    )}
  </section>

  <section className="create-group-panel">
    <div className="create-group-decoration" aria-hidden="true">
      <span>✧</span>
      <span>♡</span>
      <span>✈</span>
    </div>

    <div className="create-group-heading">
      <div>
        <p className="welcome-small">PLAN SOMETHING NEW</p>
        <h2>＋ Create a Group</h2>
        <p>Going somewhere with friends? Let's make it easy!</p>
      </div>
      <span className="create-group-icon">🧳</span>
    </div>

    <form onSubmit={createGroup} className="create-group-form">
      <label htmlFor="group-name">Trip name</label>
      <input
        id="group-name"
        type="text"
        placeholder="e.g. Weekend in Goa"
        value={groupName}
        onChange={(event) => setGroupName(event.target.value)}
        required
      />

      <label htmlFor="group-members">Who's coming along?</label>
      <input
        id="group-members"
        type="text"
        placeholder="Enter names separated by commas"
        value={groupMembers}
        onChange={(event) => setGroupMembers(event.target.value)}
        required
      />

      <p className="form-hint">
        ✧ Add between 2 and 6 unique member names.
      </p>

      <button type="submit" className="create-group-btn" disabled={saving}>
        {saving ? 'Creating your group…' : 'Create Your Group ✈'}
      </button>
    </form>
  </section>
</>
) : (
        <>
          <div className="trip-section">
            <button
              onClick={() => {
                setSelectedGroup(null);
                setExpenses([]);
                clearExpenseForm();
                setError('');
              }}
            >
              ← Back to Groups
            </button>

            <h2 className="section-title">{selectedGroup.name}</h2>
            <p>Members: {selectedGroup.members.join(', ')}</p>
          </div>

          <div className="add-expense-section">
            <h2 className="section-title">
              {editingExpenseId ? 'Edit Expense' : 'Add Expense'}
            </h2>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Select Category</option>
              <option value="Food">🍔 Food</option>
              <option value="Transport">🚕 Transport</option>
              <option value="Accommodation">🏨 Accommodation</option>
              <option value="Shopping">🛍️ Shopping</option>
              <option value="Entertainment">🎉 Entertainment</option>
              <option value="Other">📦 Other</option>
            </select>

            <input
              type="text"
              placeholder="Enter expense details"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount paid"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />

            <select
              value={paidBy}
              onChange={(event) => setPaidBy(event.target.value)}
            >
              <option value="">Who paid?</option>
              {selectedGroup.members.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>

            <button
              className="add-expense-btn"
              onClick={saveExpense}
              disabled={saving}
            >
              {saving
                ? 'Saving…'
                : editingExpenseId
                  ? 'Update Expense'
                  : 'Add Expense'}
            </button>

            {editingExpenseId && (
              <button onClick={clearExpenseForm} disabled={saving}>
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

                {expense.date && (
                  <p>Date: {new Date(expense.date).toLocaleDateString()}</p>
                )}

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

            {!expenses.length && (
              <p className="member-name">No expenses yet.</p>
            )}
          </div>

          <div className="members-section">
            <h2 className="section-title">Group Summary</h2>
            {!currentSettlement ? (
              <p role="status">Loading summary...</p>
            ) : currentSettlement.error ? (
              <p className="error-message" role="alert">{currentSettlement.error}</p>
            ) : (
              <>
                {currentSettlement.data.balances.map(({ member, paid, share, balance }) => (
                  <div className="member-card" key={member}>
                    <h3>{member}</h3>
                    <p>Amount paid: ₹{paid.toFixed(2)}</p>
                    <p>Share: ₹{share.toFixed(2)}</p>
                    <p>{balance > 0 ? 'Gets back' : balance < 0 ? 'Owes' : 'Settled'} ₹{Math.abs(balance).toFixed(2)}</p>
                  </div>
                ))}
                <h4 className="summary-text">Total Expenses: ₹{currentSettlement.data.total.toFixed(2)}</h4>
              </>
            )}
          </div>

          <section className="balance-section" aria-labelledby="settle-title">
            <h2 id="settle-title" className="section-title">Settle Up</h2>
            {!currentSettlement ? (
              <p role="status">Calculating payments…</p>
            ) : currentSettlement.error ? (
              <>
                <p className="error-message" role="alert">{currentSettlement.error}</p>
                <button onClick={() => {
                  setSettlementResult(null);
                  setSettlementAttempt(attempt => attempt + 1);
                }}>Retry</button>
              </>
            ) : (
              <>
                <p>Total: ₹{currentSettlement.data.total.toFixed(2)}</p>
                <p>Average share per person: ₹{currentSettlement.data.sharePerPerson.toFixed(2)}</p>
                {currentSettlement.data.payments.length ? (
                  <ul className="payment-list">
                    {currentSettlement.data.payments.map(({ from, to, amount }, index) => (
                      <li key={index}>{from} pays {to} ₹{amount.toFixed(2)}</li>
                    ))}
                  </ul>
                ) : <p role="status">All settled. No payments needed.</p>}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default App;
