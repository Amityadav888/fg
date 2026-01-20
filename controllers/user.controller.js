import { User } from "../models/user.model.js";
import asyncHandler from "../utils/acyncHandler.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import bcrypt from "bcrypt";

import uploadOnCloudinary from "../utils/cloudinary.js";
import { Blog } from "../models/blog.model.js";
import { Comment } from "../models/comment.model.js";

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, username, email, password, profileImage } = req.body;

  if (
    [fullName, username, email, password].some(
      (fields) => fields?.trim() === ""
    )
  ) {
    res.redirect("/register");
  }

  const exitingUser = await User.findOne({
    $or: [{ email, username }],
  });

  if (exitingUser) {
    return res.redirect("/register?error=User already exists");
  }

  const profileImageLocalPath = req.file?.path;

  if (!profileImageLocalPath) {
    res.redirect("/register");
  }
  console.log(profileImageLocalPath);

  if (!profileImageLocalPath) {
    throw new ApiError(401, "profile image not found");
  }

  console.log(`cloudinary api key ${process.env.API_KEY}`);

  const upload = await uploadOnCloudinary(profileImageLocalPath);
  console.log(upload);

  const user = await User.create({
    fullName,
    email,
    password,
    username,
    profileImage: upload.secure_url, // changed
  });
  console.log("current user:", user);

  const currentuser = await User.findById(user._id).select("-password");

  if (!currentuser) {
    throw new ApiError(401, "user not found");
  }

  await user.save();
  // return res
  //   .status(201)
  //   .json(new ApiResponse("user created successfully", currentuser, 201));

  res.redirect("/");
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password, isActive } = req.body;

  if (!email && !password) {
    // throw new ApiError(401, "all fields are required");
    return res.redirect("/login?error=all fields are required");
  }

  console.log(email, password);
  const user = await User.findOne({ email });

  console.log("user:", user);

  if (!user) {
    // throw new ApiError("user not exist");

    return res.redirect("/login?error=user not exist");
  }

  const isMatch = await user.isPasswordCorrect(password);

  if (!isMatch) {
    // throw new ApiError(401, "invalid Credentials");
    return res.redirect("/login?error=invalid credentials");
  }

  const generateAccessToken = await user.generateToken(user?._id);
  console.log("access token", generateAccessToken);

  user.isActive = true;

  res.cookie("accessToken", generateAccessToken, {
    httpOnly: true, // Prevents client-side JS access (security)
    secure: process.env.NODE_ENV === "production", // true in production (HTTPS)
    sameSite: "strict", // Prevents CSRF (adjust as needed)
    maxAge: 1000 * 60 * 15, // 15 minutes
  });

  await user.save();
  // return res
  //   .status(201)
  //   .json(new ApiResponse("user logged in successfully", user, 201));

  res.redirect("/");
});

const logoutUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  console.log(id);
  const user = await User.findById(id);

  if (!user) {
    throw new ApiError(401, "user not exist");
  }

  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  user.isActive = false;
  await user.save();

  // res.status(200).json(new ApiResponse("user log out sucessfully", user, 201));
  res.redirect("/");
});

const createBlog = asyncHandler(async (req, res) => {
  const { blogTitle, blogImage, blogDescription, createdBy, views } = req.body;

  if (!blogTitle && !blogDescription) {
    // throw new ApiError(401, "all fields are required for creating blog");
    return res.redirect("/createBlog?error=all fields are required");
  }

  const blogCoverImage = req.file?.path;

  if (!blogCoverImage) {
    // throw new ApiError(401, "blog image not found");
    return res.redirect("/createBlog?error=profile image is required");
  }

  const uploadBlogImage = await uploadOnCloudinary(blogCoverImage);
  console.log(uploadBlogImage);

  // console.log(req.user);

  const blog = await Blog.create({
    blogImage: uploadBlogImage.secure_url,
    blogTitle,
    blogDescription,
    createdBy: req.user._id,
    views,
  });

  // console.log(blog);

  res.redirect("/viewCreatedBlogs");
});

const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const blog = await Blog.findByIdAndDelete(id);

  if (!blog) {
    throw new ApiError(401, "blog not found");
  }

  console.log("blog data:", blog);
  // await blog.save();

  return res
    .status(200)
    .json(new ApiResponse("blog deleted sucessfully", blog, 201));
});

// const updateBlog = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   console.log(req.body);
//   const { blogTitle, blogDescription, blogImage } = req.body;

//   const updatedImage = req?.file.path;

//   const blog = await Blog.findByIdAndUpdate(
//     id,
//     {
//       blogTitle,
//       blogDescription,
//       blogImage: updatedImage,
//     },
//     {
//       new: true, // ✅ Return updated blog
//       runValidators: true, // ✅ Enforce schema validation
//     }
//   );

//   console.log(blog);

//   if (!blog) {
//     throw new ApiError(401, "blog not found");
//   }

//   return res
//     .status(201)
//     .json(new ApiResponse("blog updated sucessfully", blog, 201));
// });

const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;

  console.log("here");

  // ✅ Trim keys in req.body to remove leading/trailing spaces
  const cleanBody = Object.fromEntries(
    Object.entries(req.body || {}).map(([key, val]) => [key.trim(), val])
  );

  console.log("Cleaned Body:", cleanBody);

  const { blogTitle, blogDescription } = cleanBody;
  const updatedImage = req?.file?.path;

  // ✅ Only update fields that are provided
  const updates = {};
  if (blogTitle) updates.blogTitle = blogTitle;
  if (blogDescription) updates.blogDescription = blogDescription;
  if (updatedImage) updates.blogImage = updatedImage;

  const blog = await Blog.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  console.log("Updated Blog:", blog);

  if (!blog) {
    throw new ApiError(401, "blog not found");
  }

  // return res
  //   .status(201)
  //   .json(new ApiResponse("blog updated successfully", blog, 201));

  return res.redirect(`/viewCreatedBlogs`);
});

const commentOnPost = asyncHandler(async (req, res) => {
  console.log(req.body);
  const { id } = req.params;
  const { commentContent, commentAuthor, commentPost, likes, dislikes } =
    req.body;

  if (!commentContent) {
    throw new ApiError(401, "comment field required");
  }

  const findBlog = await Blog.findById(id);

  if (!findBlog) {
    throw new ApiError(401, "no blog found on which you want to do comment ");
  }

  const comment = await Comment.create({
    commentContent,
    commentAuthor: req.user?.id,
    commentPost: findBlog,
    likes,
    dislikes,
  });

  await comment.save();

  // res.status(201).json(new ApiResponse("comment sucessfully", comment, 200));

  res.redirect(`/viewBlog/${findBlog._id}`);
});

const viewCreatedBlogs = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const findBlog = await Blog.find({ createdBy: id });

  if (!findBlog) {
    throw new ApiError(401, "No Blog Is Created By This Id");
  }

  return res
    .status(200)
    .json(new ApiResponse("all blogs find sucessfully", findBlog, 200));
});

const viewSingleBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const blog = await Blog.findById(id);

  console.log("blog find :", blog);

  if (!blog) {
    throw new ApiError(401, "blog not found");
  }

  return res
    .status(201)
    .json(new ApiResponse("blog found sucessfully", blog, 200));
});

const replyComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reply } = req.body;

  console.log(reply);
  if (!reply || reply.trim() === "") {
    throw new ApiError(400, "Reply is required");
  }

  const findComment = await Comment.findById(id);

  if (!findComment) {
    throw new ApiError(401, "comment you want to reply not found");
  }

  const replyComment = await Comment.create({
    commentContent: reply,
    commentAuthor: req.user?.id,
  });

  return res
    .status(200)
    .json(new ApiResponse("reply sucessfully", replyComment, 201));
});

// const viewComments = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   console.log("blog id :", id);

//   const findComment = await Comment.find({ commentPost: id });
//   console.log(findComment);

//   if (!findComment) {
//     throw new ApiError(401, "0 comments on post");
//   }

//   return res
//     .status(200)
//     .json(new ApiResponse("comments find", findComment, 200));
// });

export {
  registerUser,
  loginUser,
  logoutUser,
  createBlog,
  deleteBlog,
  updateBlog,
  commentOnPost,
  viewCreatedBlogs,
  viewSingleBlog,
  replyComment,
};
