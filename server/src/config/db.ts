import mongoose from "mongoose";

// Connect to MongoDB Atlas and exit early if the database cannot be reached
export const connectDB = async (mongoUri: string): Promise<void> => {
  const conn = await mongoose.connect(mongoUri).catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Unknown database error";
    console.error(`MongoDB connection error: ${message}`);
    process.exit(1);
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
};
