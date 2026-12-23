const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('../index');
const User = require('../models/User');
const Group = require('../models/Group');
const Expense = require('../models/Expense');

test('settlement route requires login and group ownership', async t => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-only-settlement-secret';
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });
  const userId = '507f1f77bcf86cd799439011';
  const groupId = '507f1f77bcf86cd799439012';
  const otherGroupId = '507f1f77bcf86cd799439013';
  t.mock.method(User, 'findById', async () => ({ _id: userId, name: 'Test' }));
  t.mock.method(Group, 'findOne', async query => {
    assert.equal(query.owner, userId);
    return query._id === groupId ? { _id: groupId, members: ['A', 'B'] } : null;
  });
  t.mock.method(Expense, 'find', async query => {
    assert.equal(query.group, groupId);
    return [{ paidBy: 'A', amount: 20 }];
  });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET);
  const headers = { Authorization: `Bearer ${token}` };

  assert.equal((await fetch(`${base}/health`)).status, 200);
  assert.equal((await fetch(`${base}/groups/${groupId}/settlements`)).status, 401);
  assert.equal((await fetch(`${base}/groups/${otherGroupId}/settlements`, { headers })).status, 404);
  assert.equal((await fetch(`${base}/groups/invalid/settlements`, { headers })).status, 404);
  const response = await fetch(`${base}/groups/${groupId}/settlements`, { headers });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).payments, [{ from: 'B', to: 'A', amount: 10 }]);
});
