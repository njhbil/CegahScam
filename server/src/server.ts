import "dotenv/config";
import app from "./app";
import { createUser, hashPassword } from "./lib/auth";

const PORT = process.env.PORT || 3000;

// Akun demo hanya ada di komputer developer, tidak pernah di produksi.
if (process.env.NODE_ENV !== "production") {
  void hashPassword("123").then((hash) => createUser("admin@123", hash));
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
