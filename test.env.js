import { configDotenv } from "dotenv";
configDotenv({ path: "./.env" });

console.log("ENV CHECK:", {
  CLOUD_NAME: process.env.CLOUD_NAME,
  API_KEY: process.env.API_KEY,
  API_SECRET: process.env.API_SECRET,
});
