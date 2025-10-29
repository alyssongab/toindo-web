import { Document, Schema, model, models } from "mongoose";

export interface IVisibility extends Document {
  _id: string;
  name: string;
}

const VisibilitySchema = new Schema({
    name: { type: String, required: true, unique: true },
});

const Visibility = models.Visibility || model('Visibility', VisibilitySchema);
export default Visibility;