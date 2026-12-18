import { Building } from './models/Building.js';
import { Floor } from './models/Floor.js';

// Keep database operations together so the API routes stay easy to read.
export const managementStore = {
  createBuilding: (data) => Building.create(data),
  listBuildings: () => Building.find().sort({ name: 1 }).lean(),
  getBuilding: (id) => Building.findById(id).lean(),
  updateBuilding: (id, data) => Building.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true }).lean(),
  async deleteBuilding(id) {
    const building = await Building.findByIdAndDelete(id);
    if (building) await Floor.deleteMany({ buildingId: id });
    return building;
  },
  createFloor: (buildingId, data) => Floor.create({ ...data, buildingId }),
  listFloors: (buildingId) => Floor.find({ buildingId }).sort({ number: 1 }).lean(),
  updateFloor: (buildingId, id, data) => Floor.findOneAndUpdate(
    { _id: id, buildingId }, data, { returnDocument: 'after', runValidators: true },
  ).lean(),
  deleteFloor: (buildingId, id) => Floor.findOneAndDelete({ _id: id, buildingId }),
};
