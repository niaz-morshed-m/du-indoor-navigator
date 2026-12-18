import { HttpError } from './errors.js';

function invalid(message) {
  throw new HttpError(400, message);
}

function checkObject(body, allowed) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) invalid('A JSON object is required.');
  const unknown = Object.keys(body).filter((key) => !allowed.includes(key));
  if (unknown.length) invalid(`Unknown field: ${unknown[0]}.`);
  if (!Object.keys(body).length) invalid('Provide at least one field.');
}

function readText(value, field, max, required = false) {
  if (typeof value !== 'string') invalid(`${field} must be text.`);
  const text = value.trim();
  if (required && !text) invalid(`${field} is required.`);
  if (text.length > max) invalid(`${field} must be at most ${max} characters.`);
  return text;
}

export function validateBuilding(body, partial = false) {
  const fields = ['name', 'alternativeName', 'institution', 'description', 'address', 'numberOfFloors', 'status'];
  checkObject(body, fields);
  const result = {};
  for (const [key, max] of Object.entries({ name: 150, alternativeName: 150, institution: 150, description: 2000, address: 500 })) {
    if (key in body || (!partial && key === 'name')) result[key] = readText(body[key], key, max, key === 'name');
  }
  if ('numberOfFloors' in body || !partial) {
    if (!Number.isSafeInteger(body.numberOfFloors) || body.numberOfFloors < 0) invalid('numberOfFloors must be a non-negative integer.');
    result.numberOfFloors = body.numberOfFloors;
  }
  if ('status' in body) {
    if (!['active', 'inactive'].includes(body.status)) invalid('status must be active or inactive.');
    result.status = body.status;
  }
  return result;
}

export function validateFloor(body, partial = false) {
  checkObject(body, ['name', 'number', 'dimensions', 'description']);
  const result = {};
  if ('name' in body || !partial) result.name = readText(body.name, 'name', 150, true);
  if ('number' in body || !partial) {
    if (!Number.isSafeInteger(body.number)) invalid('number must be an integer.');
    result.number = body.number;
  }
  if ('description' in body) result.description = readText(body.description, 'description', 2000);
  if ('dimensions' in body) {
    if (body.dimensions === null) {
      result.dimensions = null;
    } else {
      const dimensions = body.dimensions;
      checkObject(dimensions, ['width', 'height']);
      if (![dimensions.width, dimensions.height].every((value) => Number.isFinite(value) && value > 0)) {
        invalid('Dimensions require positive width and height in meters.');
      }
      result.dimensions = { width: dimensions.width, height: dimensions.height };
    }
  }
  return result;
}

export function validateId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) invalid('Invalid ID.');
  return id;
}
