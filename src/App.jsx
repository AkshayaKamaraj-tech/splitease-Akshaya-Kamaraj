import './App.css';
import { useState } from 'react';

function App() {
  const [days, setDays] = useState(1);
  const [members, setMembers] = useState([]);
  const [currentMember, setCurrentMember] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [expenses, setExpenses] = useState([]); 
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');

 function addMember() {
  const memberName = currentMember.trim();

  if (
    memberName &&
    !members.some(
      member => member.name.toLowerCase() === memberName.toLowerCase()
    )
  ) {
    setMembers([...members, { name: memberName, isActive: true }]);
    setCurrentMember('');
  }
}
    function removeMember() {
  setMembers(members.map(member =>
   member.name.toLowerCase() === currentMember.trim().toLowerCase() && member.isActive
      ? { ...member, isActive: false }
      : member
  ));

  setCurrentMember('');
}

function addExpense() {
  if (Number(amount) < 0) {
    setError('Negative amounts are not allowed!');
    return;
  }

  if (!description.trim() || !isNaN(description.trim())) {
    setError('Please enter a valid expense description!');
    return;
  }

  if (!category) {
    setError('Please select an expense category!');
    return;
  }

  if (amount === '' || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    setError('Please enter a valid amount!');
    return;
  }

  if (!paidBy) {
    setError('Please select who paid!');
    return;
  }

  setError('');

  const newExpense = {
    description: description.trim(),
    amount: parseFloat(amount),
    paidBy,
    category,
    participants: members
      .filter(member => member.isActive)
      .map(member => member.name)
  };

  setExpenses([...expenses, newExpense]);

  setDescription('');
  setAmount('');
  setPaidBy('');
  setCategory('');
}

    const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);

  return (
    <div className="app-container">
      <h1 className="app-title">SplitEasy: Goa Trip</h1>
      <div className="trip-section">
      <h2 className="section-title">Trip Details</h2>
      <p>Number of days: {days}</p>
      <button onClick={() => setDays(days + 1)}>Add a Day</button>
      <button onClick={() => setDays(days>0 ? days - 1 : 0)}>Remove a Day from the Trip</button>
      </div>
      <input type="text" placeholder="Enter member name" value={currentMember}
        onChange={(e) => setCurrentMember(e.target.value)} />
    <select value={category} onChange={(e) => setCategory(e.target.value)}>
  <option value="">Select Category</option>
  <option value="Food">🍔 Food</option>
  <option value="Transport">🚕 Transport</option>
  <option value="Accommodation">🏨 Accommodation</option>
  <option value="Shopping">🛍️ Shopping</option>
  <option value="Entertainment">🎉 Entertainment</option>
  <option value="Other">📦 Other</option>
</select>
      <input type="text" placeholder="Enter expense details" value={description}
        onChange={(e) => setDescription(e.target.value)} />
      <input type="number" min="0" step="0.01" placeholder="Enter amount paid" value={amount}
        onChange={(e) => {setAmount(e.target.value); 
         setError('');}}
          />
      <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
        <option value="">Who paid?</option>
       {members
  .filter(member => member.isActive)
  .map((member, index) => (
    <option key={index} value={member.name}>
      {member.name}
    </option>
  ))}
        </select>
      <button onClick={addMember}>Add Member</button>
      <button onClick={removeMember}>Remove Member</button>
      <button className="add-expense-btn" onClick={addExpense}>Add Expense</button>
      {error && <p className="error-message">{error}</p>}
      <div className="members-section">
    <h2 className="section-title">Members</h2>
     {members.map((member, index) => (
  <p key={index} className="member-name">
    {member.name} {member.isActive ? '' : '(Removed)'}
  </p>
))}
</div> 
      <div className="expenses-section">
      <h2 className="section-title">Expense List</h2>
      {expenses.map((expense, index) => (
        <div className="expense-item" key={index}>
          <h3>{expense.description}</h3>
          <p>Amount: ₹{expense.amount}</p>
          <p>Paid By: {expense.paidBy}</p>
          <p>Category: {expense.category}</p>
          </div>
      ))}
      </div>
      {members.map((member, index) => {
        const amountFiltered = expenses
          .filter(expense => expense.paidBy === member.name)
          .reduce((sum, expense) => sum + expense.amount, 0);
          const totalShare = expenses
  .filter(expense => expense.participants.includes(member.name))
  .reduce(
    (sum, expense) => sum + expense.amount / expense.participants.length,
    0
  );

       const balance = amountFiltered - totalShare;

        return (
          <div className="member-card" key={index}>
            <h3>
  {member.name} {member.isActive ? '' : '(Removed)'}
</h3>
            <p>Amount Paid: ₹{amountFiltered}</p>
            <p>Balance: ₹{balance.toFixed(2)}
            {balance > 0 ? " (Gets back)" : balance < 0 ? " (Owes)" : " (Settled)"}
            </p>
          </div>
        );
      })}
      <h4 className="summary-text">Total Expenses: ₹{totalExpenses}</h4>
    </div>
  );
}
export default App;