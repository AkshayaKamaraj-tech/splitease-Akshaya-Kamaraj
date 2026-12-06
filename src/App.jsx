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

  function addMember() {
    setMembers([...members, currentMember]); //setMembers creates a new array with the current members and adds the new member to it
    setCurrentMember(''); //clear the input field after adding the member
  }

  function removeMember() {
    setMembers(members.filter(member => member !== currentMember)); //filter out the member to be removed
    setCurrentMember(''); //clear the input field after removing the member
  }

  function addExpense() {
    if (description && amount && paidBy) {
      const newExpense = { description, amount: parseFloat(amount), paidBy };
      setExpenses([...expenses, newExpense]); //add the new expense to the expenses array
      setDescription(''); //clear the input fields after adding the expense
      setAmount('');
      setPaidBy('');
    }}

    const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);
    const equalShare = members.length !== 0 ? totalExpenses / members.length : 0;

  return (
    <div className="app-container">
      <h1 className="app-title">SplitEasy: Goa Trip</h1>
      <p>Number of days: {days}</p>
      <button onClick={() => setDays(days + 1)}>Add a Day</button>
      <button onClick={() => setDays(days - 1)}>Remove a Day from the Trip</button>
      <input type="text" placeholder="Enter member name" value={currentMember}
        onChange={(e) => setCurrentMember(e.target.value)} />
      <input type="text" placeholder="Enter expense description" value={description}
        onChange={(e) => setDescription(e.target.value)} />
      <input type="number" placeholder="Enter amount paid" value={amount}
        onChange={(e) => setAmount(e.target.value)} />
      <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
        <option value="">Who paid?</option>
        {members.map((member, index) => (
          <option key={index} value={member}>{member}</option>
        ))}
        </select>
      <button onClick={addMember}>Add Member</button>
      <button onClick={removeMember}>Remove Member</button>
      <button className="add-expense-btn" onClick={addExpense}>Add Expense</button>
      <h2 className="member-list">Members: {members.join(" , ")}</h2>
      <h2 className="section-title">Expense List</h2>
      {expenses.map((expense, index) => (
        <div className="expense-item" key={index}>
          <h3>{expense.description}</h3>
          <p>Amount: ₹{expense.amount}</p>
          <p>Paid By: {expense.paidBy}</p>
          </div>
      ))}
      {members.map((member, index) => {
        const amountFiltered = expenses
          .filter(expense => expense.paidBy === member)
          .reduce((sum, expense) => sum + expense.amount, 0);
        const balance = amountFiltered - equalShare;

        return (
          <div className="member-card" key={index}>
            <h3>{member}</h3>
            <p>Amount Paid: ₹{amountFiltered}</p>
            <p>Balance: ₹{balance.toFixed(2)}
            {balance > 0 ? " (Gets back)" : balance < 0 ? " (Owes)" : " (Settled)"}
            </p>
          </div>
        );
      })}
      <h4 className="summary-text">Total Expenses: ₹{totalExpenses}</h4>
      <h4 className="summary-text">Equal Share: ₹{equalShare.toFixed(2)}</h4>
    </div>
  );
}

export default App;