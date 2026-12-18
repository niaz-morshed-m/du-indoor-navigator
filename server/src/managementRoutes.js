import { Router } from 'express';
import { requireAuth } from './auth.js';
import { HttpError } from './errors.js';
import { managementStore } from './managementStore.js';
import { validateBuilding, validateFloor, validateId } from './managementValidation.js';

function found(value, label) {
  if (!value) throw new HttpError(404, `${label} not found.`);
  return value;
}

export function createManagementRouter(secret, store = managementStore) {
  const router = Router();
  const auth = requireAuth(secret);

  router.get('/', async (req, res) => {
    res.json({ buildings: await store.listBuildings() });
  });
  router.post('/', auth, async (req, res) => {
    const building = await store.createBuilding(validateBuilding(req.body));
    res.status(201).json({ building });
  });
  router.get('/:buildingId', async (req, res) => {
    const building = found(await store.getBuilding(validateId(req.params.buildingId)), 'Building');
    res.json({ building });
  });
  router.patch('/:buildingId', auth, async (req, res) => {
    const id = validateId(req.params.buildingId);
    const building = found(await store.updateBuilding(id, validateBuilding(req.body, true)), 'Building');
    res.json({ building });
  });
  router.delete('/:buildingId', auth, async (req, res) => {
    found(await store.deleteBuilding(validateId(req.params.buildingId)), 'Building');
    res.status(204).end();
  });

  async function requireBuilding(req, res, next) {
    found(await store.getBuilding(validateId(req.params.buildingId)), 'Building');
    next();
  }

  router.get('/:buildingId/floors', requireBuilding, async (req, res) => {
    res.json({ floors: await store.listFloors(req.params.buildingId) });
  });
  router.post('/:buildingId/floors', auth, requireBuilding, async (req, res) => {
    const floor = await store.createFloor(req.params.buildingId, validateFloor(req.body));
    res.status(201).json({ floor });
  });
  router.patch('/:buildingId/floors/:floorId', auth, requireBuilding, async (req, res) => {
    const floor = found(await store.updateFloor(
      req.params.buildingId, validateId(req.params.floorId), validateFloor(req.body, true),
    ), 'Floor');
    res.json({ floor });
  });
  router.delete('/:buildingId/floors/:floorId', auth, requireBuilding, async (req, res) => {
    found(await store.deleteFloor(req.params.buildingId, validateId(req.params.floorId)), 'Floor');
    res.status(204).end();
  });
  return router;
}
