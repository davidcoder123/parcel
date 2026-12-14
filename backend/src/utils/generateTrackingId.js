import Consignment from '../models/Consignment.js';

export async function generateUniqueTrackingId() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const digits = Math.floor(100000 + Math.random() * 900000);
    const candidate = `FDX-${digits}`;
    const exists = await Consignment.exists({ trackingId: candidate });
    if (!exists) {
      return candidate;
    }
  }
  throw new Error('Unable to generate a unique tracking ID. Please retry.');
}