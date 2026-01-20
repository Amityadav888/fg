import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const testConnection = async () => {
  const uri = process.env.MONGO_URI;
  const client = new MongoClient(uri);
  
  try {
    console.log("Testing direct MongoDB connection...");
    await client.connect();
    console.log("✅ Direct connection successful!");
    await client.close();
  } catch (error) {
    console.error("❌ Direct connection failed:", error.message);
  }
};

testConnection();