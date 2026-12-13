import { Schema, model, Types } from "mongoose";

export interface IModule {
  name: string;
  code: string;
  lecturer: string;
  semester: number;
  owner: Types.ObjectId; 
}

const moduleSchema = new Schema<IModule>(
  {
    name: { type: String, required: true },
    code: { type: String, required: true },
    lecturer: { type: String, required: true },
    semester: { type: Number, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

export const ModuleModel = model<IModule>("Module", moduleSchema);