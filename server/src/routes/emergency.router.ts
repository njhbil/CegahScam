import {Router} from "express";
import multer from "multer";
import { reportData, reportFinancial } from "../controllers/emergency.controller";



const router = Router();
const upload = multer ({
    storage: multer.memoryStorage(),
    // Satu file maksimal 15 MB, jumlah dan ukuran isian lain ikut dibatasi.
    limits: { fileSize: 15 * 1024 * 1024, files: 1, fields: 20, fieldSize: 64 * 1024 },
    fileFilter: (_, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Format file tidak didukung. Hanya JPG, PNG, dan WEBP yang diperbolehkan."));
        }}
})

// Route for report data
router.post("/data", upload.single("fileBukti"), reportData);

// Route for report financial
router.post("/financial", upload.single("file"), reportFinancial);



export default router;