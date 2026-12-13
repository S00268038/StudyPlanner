import type { Request, Response } from "express";
import mongoose from "mongoose";
import { taskInput } from "../validation/schemas.js";
import * as service from "../services/tasks.js";
import { ModuleModel } from "../models/modules.js";

const validId = (id: string) => mongoose.Types.ObjectId.isValid(id);

// the logged-in user's id, put there by the authenticateJWT middleware
const userId = (req: Request): string => req.user!.sub;

// the module a task points to must exist AND belong to the logged-in user
const moduleIsUsable = async (moduleId: string, user: string, res: Response): Promise<boolean> => {
  const found = await ModuleModel.findById(moduleId);
  if (!found) { res.status(400).json({ message: "Module does not exist" }); return false; }
  if (found.owner.toString() !== user) {
    res.status(403).json({ message: "You do not own that module" }); return false;
  }
  return true;
};

export const listTasks = async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { owner: userId(req) }; // only my tasks

  if (req.query.module) {
    const moduleId = String(req.query.module);
    if (!validId(moduleId)) { res.status(400).json({ message: "Invalid module id" }); return; }
    filter.module = moduleId;
  }

  if (req.query.priority) filter.priority = String(req.query.priority);

  if (req.query.completed) filter.completed = req.query.completed === "true";
  res.status(200).json(await service.getAllTasks(filter));
};

export const getTask = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!validId(id)) { res.status(400).json({ message: "Invalid task id" }); return; }

  const found = await service.getTaskById(id);
  if (!found) { res.status(404).json({ message: "Task not found" }); return; }
  if (found.owner.toString() !== userId(req)) {
    res.status(403).json({ message: "You do not own this task" }); return;
  }
  res.status(200).json(found);
};

export const addTask = async (req: Request, res: Response) => {
  const result = taskInput.safeParse(req.body);
  if (!result.success) { res.status(400).json({ errors: result.error.issues }); return; }

  if (!(await moduleIsUsable(result.data.module, userId(req), res))) return;

  res.status(201).json(await service.createTask(result.data, userId(req)));
};

export const editTask = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!validId(id)) { res.status(400).json({ message: "Invalid task id" }); return; }

  const result = taskInput.safeParse(req.body);
  if (!result.success) { res.status(400).json({ errors: result.error.issues }); return; }

  const existing = await service.getTaskById(id);
  if (!existing) { res.status(404).json({ message: "Task not found" }); return; }
  if (existing.owner.toString() !== userId(req)) {
    res.status(403).json({ message: "You do not own this task" }); return;
  }

  if (!(await moduleIsUsable(result.data.module, userId(req), res))) return;

  res.status(200).json(await service.updateTaskById(id, result.data));
};

export const removeTask = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!validId(id)) { res.status(400).json({ message: "Invalid task id" }); return; }

  const existing = await service.getTaskById(id);
  if (!existing) { res.status(404).json({ message: "Task not found" }); return; }
  if (existing.owner.toString() !== userId(req)) {
    res.status(403).json({ message: "You do not own this task" }); return;
  }

  await service.deleteTaskById(id);
  res.status(204).send();
};