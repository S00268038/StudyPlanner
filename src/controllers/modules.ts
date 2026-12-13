import type { Request, Response } from "express";
import mongoose from "mongoose";
import { moduleInput } from "../validation/schemas.js";
import * as service from "../services/modules.js";

const validId = (id: string) => mongoose.Types.ObjectId.isValid(id);

// the logged-in user's id, put there by the authenticateJWT middleware
const userId = (req: Request): string => req.user!.sub;

export const listModules = async (req: Request, res: Response) => {
  res.status(200).json(await service.getAllModules(userId(req)));
};

export const getModule = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!validId(id)) { res.status(400).json({ message: "Invalid module id" }); return; }

  const found = await service.getModuleById(id);
  if (!found) { res.status(404).json({ message: "Module not found" }); return; }
  if (found.owner.toString() !== userId(req)) {
    res.status(403).json({ message: "You do not own this module" }); return;
  }
  res.status(200).json(found);
};

export const addModule = async (req: Request, res: Response) => {
  const result = moduleInput.safeParse(req.body);
  if (!result.success) { res.status(400).json({ errors: result.error.issues }); return; }

  res.status(201).json(await service.createModule(result.data, userId(req)));
};

export const editModule = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!validId(id)) { res.status(400).json({ message: "Invalid module id" }); return; }

  const result = moduleInput.safeParse(req.body);
  if (!result.success) { res.status(400).json({ errors: result.error.issues }); return; }

  const existing = await service.getModuleById(id);
  if (!existing) { res.status(404).json({ message: "Module not found" }); return; }
  if (existing.owner.toString() !== userId(req)) {
    res.status(403).json({ message: "You do not own this module" }); return;
  }

  res.status(200).json(await service.updateModuleById(id, result.data));
};

export const removeModule = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!validId(id)) { res.status(400).json({ message: "Invalid module id" }); return; }

  const existing = await service.getModuleById(id);
  if (!existing) { res.status(404).json({ message: "Module not found" }); return; }
  if (existing.owner.toString() !== userId(req)) {
    res.status(403).json({ message: "You do not own this module" }); return;
  }

  await service.deleteModuleById(id);
  res.status(204).send();
};