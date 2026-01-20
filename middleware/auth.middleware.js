import { User } from "../models/user.model.js";
import asyncHandler from "../utils/acyncHandler.js";
import ApiError from "../utils/apiError.js";
import jwt from "jsonwebtoken";
import ApiResponse from "../utils/apiResponse.js";

const verifyJwt = asyncHandler(async (req, res, next) => {
  console.log("acess token for verify :", req?.cookies?.accessToken);
  const token = req?.cookies?.accessToken;

  if (!token) {
    // throw new ApiError(401, "token is not generated");
    req.user = null;
    return next();
  }

  const decode = jwt.verify(token, process.env.ACCESS_TOKEN);

  const user = await User.findById(decode?._id);

  if (!user) {
    throw new ApiError(401, "user is not find");
  }

  req.user = user;

  next();
});

export default verifyJwt;
