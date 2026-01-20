import { configDotenv } from "dotenv";
configDotenv({ path: "./.env" });

import express from "express";
import path from "path";
import cookieParser from "cookie-parser";

import userRoute from "./routes/user.routes.js";
import { Blog } from "./models/blog.model.js";
import verifyJwt from "./middleware/auth.middleware.js";
import methodOveride from "method-override";
import { Comment } from "./models/comment.model.js";

const app = express();

// Middleware

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOveride("_method"));

// EJS Setup
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

// Static folder
app.use(express.static("public"));

// ✅ JWT Middleware to extract user from cookie
app.use(verifyJwt); // <== this sets req.user

// ✅ Global middleware: makes "user" available in all EJS views
app.use((req, res, next) => {
  res.locals.user = req.user || null; // now this works
  next();
});

// ✅ JWT Middleware to extract user from cookie
// app.use(verifyJwt);

// ✅ Global middleware: makes "user" available in all EJS views
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  next();
});

// Routes
app.use("/api/v1/users", userRoute);

// Home Page
app.get("/", async (req, res) => {
  const allBlogs = await Blog.find();
  res.render("pages/home", {
    blogs: allBlogs,
  });
});

// Login Page
app.get("/login", (req, res) => {
  res.render("pages/login", {
    error: req.query.error || null,
  });
});

// Register Page
app.get("/register", (req, res) => {
  res.render("pages/register", {
    error: req.query.error || null,
  });
});

// Logout Route
app.get("/logout", verifyJwt, (req, res) => {
  res.clearCookie("accessToken");
  res.redirect("/");
});

app.get("/createBlog", verifyJwt, (req, res) => {
  res.render("pages/add-blog", {
    user: req.user,

    error: req.query.error || null,
  });
});

app.get("/viewCreatedBlogs", verifyJwt, async (req, res) => {
  const userId = req.user.id;

  const blogs = await Blog.find({ createdBy: userId }).populate("createdBy");

  res.render("pages/view-blog", { blogs });
});
app.delete("/deleteBlog/:id", verifyJwt, async (req, res) => {
  const blogId = req.params.id;
  await Blog.findByIdAndDelete(blogId);
  res.redirect("/");
});

app.get("/updateBlog/:id", verifyJwt, async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  console.log("blog data:", blog);

  res.render("pages/update-blog", { blog });

  // res.redirect("/");
  console.log("route hit");
});

app.get("/viewBlog/:id", async (req, res) => {
  const { id } = req.params;
  const blog = await Blog.findById(id);
  if (!blog) {
    console.log("blog not found");
  }
  const comment = await Comment.find({ commentPost: id }).populate(
    "commentAuthor"
  );

  await Blog.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
  res.render("pages/viewSingleblog", { blog, comment });
});

app.get("/comment/:id", async (req, res) => {
  const { id } = req.params;
  const blog = await Blog.findById(id);

  if (!blog) {
    console.log("blog is not created ");
  }

  res.render("/viewSingle.ejs", { blog });
});

app.post("/:id/likeComment/", async (req, res) => {
  console.log("first");
  await Comment.findByIdAndUpdate(req.params.id, { $inc: { likes: 1 } });
  // res.redirect(`/comment/${req.params.id}`);
  res.redirect("/");
});

app.post("/:id/dislikeComment/", async (req, res) => {
  await Comment.findByIdAndUpdate(req.params.id, { $inc: { dislikes: 1 } });
  res.redirect("/");
});

// app.get("views/:id", async (req, res) => {
//   await Blog.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
//   res.redirect(`viewBlog/${id}`);
// });

// app.get("replyComment/:id/", async (req, res) => {
//   // comment/ blogid / replycomment/comment id

//   const { id } = req.params;

//   const findComment = await Comment.findById(id);

//   if (!findComment) {
//     console.log("comment not find ");
//   }

//   res.render("pages/viewSingleBlog", { findComment });
// });
app.get("/replyComment/:id", async (req, res) => {
  const { id } = req.params;

  const findComment = await Comment.findById(id);

  if (!findComment) {
    return res.status(404).send("Comment not found");
  }

  const blog = await Blog.findById(findComment.commentPost).populate(
    "createdBy"
  );

  const comment = await Comment.find({ commentPost: blog._id }).populate(
    "commentAuthor"
  );

  res.render("pages/viewSingleBlog", { blog, comment });
});

export default app;
