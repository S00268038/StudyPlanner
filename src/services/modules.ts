import { ModuleModel } from "../models/modules.js";
import type { IModule } from "../models/modules.js";

type ModuleData = Omit<IModule, "owner">; 

export const getAllModules = (owner: string) => ModuleModel.find({ owner });
export const getModuleById = (id: string) => ModuleModel.findById(id);
export const createModule = (data: ModuleData, owner: string ) => 
  ModuleModel.create({ ...data, owner });
export const updateModuleById = (id: string, data: ModuleData) =>
  ModuleModel.findByIdAndUpdate(id, data, { returnDocument: "after" }); // returns the updated version
export const deleteModuleById = (id: string) => ModuleModel.findByIdAndDelete(id);