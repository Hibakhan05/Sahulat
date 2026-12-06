import Service from '../models/Service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listServices = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;

  const services = await Service.find(filter).sort({ category: 1, name: 1 });
  res.status(200).json({ success: true, data: { services } });
});
