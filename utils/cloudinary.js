import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import { configDotenv } from "dotenv";
configDotenv({ path: "./.env" });

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) return null;

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });

    // Delete file after upload
    console.log("DELETING FILE");
    fs.unlinkSync(localFilePath);

    return response;
  } catch (error) {
    console.error("Upload error:", error);

    //Clean up file if error happens
    fs.unlinkSync(localFilePath);
    return null;
  }
};

export default uploadOnCloudinary;
