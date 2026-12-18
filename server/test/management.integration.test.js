import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { Building } from '../src/models/Building.js';
import { Floor } from '../src/models/Floor.js';
import { User } from '../src/models/User.js';
import { seedDemoData } from '../src/seedData.js';

const uri = process.env.TEST_MONGODB_URI;
const secret = 'integration-test-secret-with-32-characters';

test('building, floor, authentication and seed APIs with MongoDB', { skip: !uri }, async (t) => {
  // Use a fresh database for each run. Only this generated database is dropped.
  const dbName = `du_test_${randomUUID().replaceAll('-', '')}`;
  await mongoose.connect(uri, { dbName });
  t.after(async () => {
    try { await mongoose.connection.dropDatabase(); }
    finally { await mongoose.disconnect(); }
  });
  await Promise.all([Building.init(), Floor.init(), User.init()]);
  const server = createApp({ clientUrl: 'http://localhost:5173', jwtSecret: secret }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  let token;
  async function request(path, method = 'GET', body, authenticated = true) {
    const response = await fetch(base + path, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(authenticated && token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    return { status: response.status, body: response.status === 204 ? null : await response.json() };
  }

  const credentials = { email: 'admin@example.com', password: 'test-password-123' };
  const registered = await request('/auth/register', 'POST', credentials);
  assert.equal(registered.status, 201);
  token = registered.body.token;
  assert.equal((await request('/auth/me')).body.user.email, credentials.email);
  assert.equal((await request('/auth/register', 'POST', credentials)).status, 409);
  assert.equal((await request('/auth/login', 'POST', { ...credentials, password: 'wrong-password' })).status, 401);
  const login = await request('/auth/login', 'POST', credentials);
  assert.equal(login.status, 200);
  token = login.body.token;

  assert.equal((await request('/buildings', 'POST', { name: 'Test', numberOfFloors: 1 }, false)).status, 401);
  assert.equal((await request('/buildings', 'POST', { name: '', numberOfFloors: -1 })).status, 400);
  assert.equal((await request('/buildings', 'POST', { name: 'Test', numberOfFloors: 1, extra: true })).status, 400);
  const created = await request('/buildings', 'POST', { name: 'Test Building', numberOfFloors: 2 });
  assert.equal(created.status, 201);
  const id = created.body.building._id;
  assert.equal((await request('/buildings', 'POST', { name: 'Test Building', numberOfFloors: 2 })).status, 409);
  assert.equal((await request('/buildings')).body.buildings.length, 1);
  assert.equal((await request(`/buildings/${id}`)).body.building.name, 'Test Building');
  assert.equal((await request('/buildings/not-an-id')).status, 400);
  assert.equal((await request('/buildings/000000000000000000000000')).status, 404);
  assert.equal((await request(`/buildings/${id}`, 'PATCH', { status: 'inactive' })).body.building.status, 'inactive');
  assert.equal((await request(`/buildings/${id}`, 'PATCH', { status: 'unknown' })).status, 400);
  const floorsPath = `/buildings/${id}/floors`;
  assert.equal((await request(floorsPath)).body.floors.length, 0);
  assert.equal((await request(floorsPath, 'POST', { name: 'Ground', number: 0, dimensions: { width: -1, height: 2 } })).status, 400);
  const floor = await request(floorsPath, 'POST', { name: 'Ground', number: 0 });
  assert.equal(floor.status, 201);
  const floorId = floor.body.floor._id;
  assert.equal((await request(floorsPath, 'POST', { name: 'Duplicate', number: 0 })).status, 409);
  const updated = await request(`${floorsPath}/${floorId}`, 'PATCH', { name: 'Ground Floor', dimensions: { width: 10, height: 12 } });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.floor.dimensions.width, 10);
  assert.equal((await request(floorsPath)).body.floors[0].number, 0);
  assert.equal((await request(`${floorsPath}/000000000000000000000000`, 'DELETE')).status, 404);
  assert.equal((await request(`${floorsPath}/${floorId}`, 'DELETE')).status, 204);
  await request(floorsPath, 'POST', { name: 'Ground Floor', number: 0 });
  assert.equal((await request(`/buildings/${id}`, 'DELETE')).status, 204);
  assert.equal(await Floor.countDocuments({ buildingId: id }), 0);
  assert.equal((await request(`/buildings/${id}`)).status, 404);

  const sample = await seedDemoData();
  await seedDemoData();
  const sampleFloors = await Floor.find({ buildingId: sample._id }).sort({ number: 1 }).lean();
  assert.equal(sampleFloors.length, 5);
  assert.deepEqual(sampleFloors.map((item) => item.number), [0, 1, 2, 3, 4]);
  assert.ok(sampleFloors.every((item) => item.dimensions === null));
  assert.equal(await Building.countDocuments({ name: 'Arts Building' }), 1);
});
