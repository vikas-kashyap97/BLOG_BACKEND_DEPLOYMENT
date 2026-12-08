import app from "./app.js";
import cloudinary from "cloudinary";


cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
  api_key: process.env.CLOUDINARY_CLIENT_API,
  api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
});

const missingEnv = [
  "MONGO_URL",
  "FRONTEND_URL",
  "JWT_SECRET_KEY",
  "CLOUDINARY_CLIENT_NAME",
  "CLOUDINARY_CLIENT_API",
  "CLOUDINARY_CLIENT_SECRET",
].filter((key) => !process.env[key]);
if (missingEnv.length > 0) {
  console.warn(`Missing environment variables: ${missingEnv.join(", ")}`);
}

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
