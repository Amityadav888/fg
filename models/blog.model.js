import mongoose from "mongoose";
import { Schema } from "mongoose";
import { type } from "os";

const blogSchema = new Schema({
  blogImage: {
    type: String,
    required: true,
  },
  blogTitle: {
    type: String,
    required: true,
  },
  blogDescription: {
    type: String,
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  views: {
    type: Number,
  },
});

export const Blog = mongoose.model("Blog", blogSchema);
