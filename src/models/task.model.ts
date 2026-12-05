import "server-only";
import mongoose, { InferSchemaType, Model, Schema } from "mongoose";
import { AppConstants } from "@/utils/constants";
import { SpaceEnum, TaskStatusEnum } from "@/utils/enums";

const taskSchema = new Schema(
  {
    /**
     * Isolation key – `personal:<clientId>` or `team:<teamId>`.
     * Every query is scoped by it, so tasks can never mix between spaces.
     */
    workspaceKey: { type: String, required: true, index: true },
    space: { type: String, enum: Object.values(SpaceEnum), required: true },
    title: { type: String, required: true, trim: true, maxlength: AppConstants.TITLE_MAX_LENGTH },
    dueDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    status: {
      type: String,
      enum: Object.values(TaskStatusEnum),
      default: TaskStatusEnum.TODO,
      required: true,
    },
    createdBy: { type: String, required: true },
  },
  { timestamps: true },
);

taskSchema.index({ workspaceKey: 1, createdAt: -1 });

export type TaskDocument = InferSchemaType<typeof taskSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const TaskModel: Model<TaskDocument> =
  (mongoose.models.Task as Model<TaskDocument>) ?? mongoose.model<TaskDocument>("Task", taskSchema);
