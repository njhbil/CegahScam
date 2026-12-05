import "dotenv/config";
import app from "./app";
import { createUser, hashPassword, removeWeakDemoUser } from "./lib/auth";

const PORT = process.env.PORT || 3000;

// Akun demo hanya dibuat kalau diminta lewat SEED_DEMO (komputer developer).
// Selain itu, sisa akun demo di database ikut dibersihkan.
if (process.env.SEED_DEMO === "true" && process.env.NODE_ENV !== "production") {
  void hashPassword("123").then((hash) => createUser("admin@123", hash));
} else {
  void removeWeakDemoUser("admin@123", "123");
}

if (process.env.NODE_ENV === "production" && !process.env.AI_API_TOKEN) {
  console.error("AI_API_TOKEN belum diisi.");
  process.exit(1);
}

app.listen(PORT, (error?: Error) => {
  if (error) {
    console.error(`Server gagal dijalankan di port ${PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Server is running on port ${PORT}`);
});
