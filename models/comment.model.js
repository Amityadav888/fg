import { Schema } from "mongoose";
import mongoose from "mongoose";

const commentSchema = new Schema({
  commentContent: {
    type: String,
    required: true,
  },
  replyComment: [
    {
      type: String,
    },
  ],
  commentPost: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Blog", //Comment
  },
  commentAuthor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  likes: {
    type: Number,
  },
  dislikes: {
    type: Number,
  },
});

export const Comment = mongoose.model("Comment", commentSchema);
