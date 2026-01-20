import { Router } from "express";
import {
  commentOnPost,
  createBlog,
  deleteBlog,
  loginUser,
  logoutUser,
  registerUser,
  replyComment,
  updateBlog,
  // viewComments,
  viewCreatedBlogs,
  viewSingleBlog,
} from "../controllers/user.controller.js";
import upload from "../middleware/multer.middleware.js";
import verifyJwt from "../middleware/auth.middleware.js";

const router = Router();

router.route("/register").post(upload.single("profileImage"), registerUser);
router.route("/login").post(loginUser);
router.route("/logout/:id").post(logoutUser);

// blog route

router
  .route("/createBlog")
  .post(verifyJwt, upload.single("blogImage"), createBlog);

router.route("/deleteBlog/:id").delete(verifyJwt, deleteBlog);

router
  .route("/updateBlog/:id")
  .patch(verifyJwt, upload.single("blogImage"), updateBlog);

router.route("/viewCreatedBlogs/:id").get(verifyJwt, viewCreatedBlogs);

router.route("/viewBlog/:id").get(viewSingleBlog);

// comment on post

router.route("/comment/:id").post(verifyJwt, commentOnPost);

router.route("/replyComment/:id").post(verifyJwt, replyComment);

// router.route("/viewComment/:id").get(viewComments);
export default router;
