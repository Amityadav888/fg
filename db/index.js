import mongoose from "mongoose";

mongoose.set('strictQuery', false);

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  
  const options = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  };
  
  try {
    await mongoose.connect(uri, options);
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

export default connectDB;