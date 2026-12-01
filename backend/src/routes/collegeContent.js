import { Router } from "express";
import College from "../models/College.js";
import Faculty from "../models/Faculty.js";
import Placement from "../models/Placement.js";
import Facility from "../models/Facility.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const resources = [
  { path: "colleges", Model: College, publicFilter: { active: true }, sort: { order: 1, name: 1 } },
  { path: "faculty", Model: Faculty, publicFilter: { status: "active", approved: true }, sort: { name: 1 } },
  { path: "placements", Model: Placement, publicFilter: { published: true, verified: true }, sort: { batch: -1, packageLpa: -1 } },
  { path: "facilities", Model: Facility, publicFilter: { active: true }, sort: { order: 1, name: 1 } }
];

for (const resource of resources) {
  const { path, Model, publicFilter, sort } = resource;
  router.get(`/public/${path}`, async (req, res, next) => {
    try {
      const filter = { ...publicFilter };
      if (path === "facilities" && req.query.collegeCode) filter.collegeCode = String(req.query.collegeCode).toUpperCase();
      if (path === "facilities" && req.query.department) filter.department = String(req.query.department).slice(0, 100);
      if (path === "faculty" && req.query.department) filter.department = String(req.query.department);
      if (path === "placements" && req.query.department) filter.department = String(req.query.department);
      res.json({ items: await Model.find(filter).sort(sort).limit(200).lean() });
    } catch (error) { next(error); }
  });

  router.get(`/admin/${path}`, requireAuth, requireRole("super_admin", "editor"), async (req, res, next) => {
    try { res.json({ items: await Model.find().sort(sort).limit(500).lean() }); }
    catch (error) { next(error); }
  });
  router.post(`/admin/${path}`, requireAuth, requireRole("super_admin", "editor"), async (req, res, next) => {
    try { res.status(201).json({ item: await Model.create(req.body) }); }
    catch (error) { next(error); }
  });
  router.put(`/admin/${path}/:id`, requireAuth, requireRole("super_admin", "editor"), async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ message: "Record not found" });
      res.json({ item });
    } catch (error) { next(error); }
  });
  router.delete(`/admin/${path}/:id`, requireAuth, requireRole("super_admin"), async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ message: "Record not found" });
      res.json({ message: "Record deleted" });
    } catch (error) { next(error); }
  });
}

export default router;
