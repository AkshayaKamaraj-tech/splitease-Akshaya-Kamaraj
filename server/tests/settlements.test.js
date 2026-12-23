const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateSettlements } = require('../services/calculateSettlements');

function verify(members, expenses) {
  const result = calculateSettlements(members, expenses);
  const remaining = new Map(result.balances.map(b => [b.member, Math.round(b.balance * 100)]));
  assert.ok(result.payments.length <= Math.max(0, members.length - 1));
  for (const payment of result.payments) {
    const cents = Math.round(payment.amount * 100);
    assert.ok(cents > 0);
    remaining.set(payment.from, remaining.get(payment.from) + cents);
    remaining.set(payment.to, remaining.get(payment.to) - cents);
  }
  assert.deepEqual([...remaining.values()], members.map(() => 0));
  assert.equal(result.balances.reduce((sum, b) => sum + Math.round(b.share * 100), 0), Math.round(result.total * 100));
  return result;
}

test('three people settle with two payments', () => {
  const result = verify(['Aman', 'Riya', 'Karan'], [
    { paidBy: 'Aman', amount: 900 }, { paidBy: 'Riya', amount: 300 }
  ]);
  assert.equal(result.sharePerPerson, 400);
  assert.deepEqual(result.payments, [
    { from: 'Karan', to: 'Aman', amount: 400 },
    { from: 'Riya', to: 'Aman', amount: 100 }
  ]);
});

test('four people settle with three payments', () => {
  const result = verify(['A', 'B', 'C', 'D'], [
    { paidBy: 'A', amount: 1000 }, { paidBy: 'B', amount: 600 }
  ]);
  assert.equal(result.sharePerPerson, 400);
  assert.equal(result.payments.length, 3);
});

test('equal contributions need no payments', () => {
  assert.deepEqual(verify(['A', 'B'], [
    { paidBy: 'A', amount: 20 }, { paidBy: 'B', amount: 20 }
  ]).payments, []);
});

test('no expenses need no payments', () => {
  assert.deepEqual(verify(['A', 'B'], []).payments, []);
  assert.deepEqual(calculateSettlements([], []), {
    total: 0, sharePerPerson: 0, balances: [], payments: []
  });
});

test('remainders are distributed in paise without creating money', () => {
  const result = verify(['A', 'B', 'C'], [{ paidBy: 'A', amount: 1 }]);
  assert.deepEqual(result.balances.map(b => b.share), [0.34, 0.33, 0.33]);
});

test('rejects an unknown payer', () => {
  assert.throws(() => calculateSettlements(['A', 'B'], [{ paidBy: 'C', amount: 10 }]));
});
