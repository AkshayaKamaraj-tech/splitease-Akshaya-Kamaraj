// Work in integer paise so rounding cannot create a payment that does not exist.
function calculateSettlements(members, expenses) {
  const paid = members.map(() => 0);
  let total = 0;

  for (const expense of expenses) {
    const index = members.indexOf(expense.paidBy);
    const cents = Math.round((expense.amount + Number.EPSILON) * 100);
    if (index < 0 || !Number.isSafeInteger(cents) || cents < 0) {
      throw new Error('Invalid expense for this group.');
    }
    paid[index] += cents;
    total += cents;
    if (!Number.isSafeInteger(total)) throw new Error('Expense total is too large.');
  }

  if (!members.length) {
    return { total: 0, sharePerPerson: 0, balances: [], payments: [] };
  }

  const baseShare = Math.floor(total / members.length);
  const remainder = total % members.length;
  const entries = members.map((member, index) => {
    const share = baseShare + (index < remainder ? 1 : 0);
    return { member, paid: paid[index], share, balance: paid[index] - share };
  });

  const debtors = entries.filter(entry => entry.balance < 0)
    .map(entry => ({ member: entry.member, remaining: -entry.balance }));
  const creditors = entries.filter(entry => entry.balance > 0)
    .map(entry => ({ member: entry.member, remaining: entry.balance }));
  const payments = [];

  while (debtors.length && creditors.length) {
    debtors.sort((a, b) => b.remaining - a.remaining);
    creditors.sort((a, b) => b.remaining - a.remaining);
    const debtor = debtors[0];
    const creditor = creditors[0];
    const amount = Math.min(debtor.remaining, creditor.remaining);
    payments.push({ from: debtor.member, to: creditor.member, amount: amount / 100 });
    debtor.remaining -= amount;
    creditor.remaining -= amount;
    if (!debtor.remaining) debtors.shift();
    if (!creditor.remaining) creditors.shift();
  }

  return {
    total: total / 100,
    sharePerPerson: Math.round(total / members.length) / 100,
    balances: entries.map(entry => ({
      member: entry.member,
      paid: entry.paid / 100,
      share: entry.share / 100,
      balance: entry.balance / 100
    })),
    payments
  };
}

module.exports = { calculateSettlements };
