// import multer from "multer"

// const storage = multer.diskStorage({
//     destination: function(req, file, cb){
//         cb(null, "public")
//     },
//     filename:function(req, file, cb){
//         const filename = Date.now() + "-" + file.originalname;
//         cb(null, filename)
//     }
// })

// export const upload = multer({
//     storage,
//     limits: {fileSize: 5 * 1024 * 1024},
// })

import multer from "multer";
import fs from "fs";
import path from "path";

const uploadDir = "/tmp/resumes";

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },

    filename: function (req, file, cb) {
        const filename = Date.now() + "-" + file.originalname;
        cb(null, filename);
    }
});

export const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== "application/pdf") {
            return cb(new Error("Only PDF files are allowed"));
        }

        cb(null, true);
    }
});