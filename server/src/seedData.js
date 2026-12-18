import { Building } from './models/Building.js';
import { Floor } from './models/Floor.js';

export async function seedDemoData() {
  await Promise.all([Building.init(), Floor.init()]);
  const building = await Building.findOneAndUpdate(
    { name: 'Arts Building' },
    { $setOnInsert: {
      name: 'Arts Building',
      alternativeName: 'কলাভবন',
      institution: 'University of Dhaka',
      numberOfFloors: 5,
      status: 'active',
    } },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
  const names = ['Ground Floor', 'First Floor', 'Second Floor', 'Third Floor', 'Fourth Floor'];
  for (const [number, name] of names.entries()) {
    await Floor.updateOne(
      { buildingId: building._id, number },
      { $setOnInsert: { buildingId: building._id, number, name } },
      { upsert: true, runValidators: true },
    );
  }
  return building;
}
