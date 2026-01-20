import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public"); // Files saved to /public
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname); //ya line ext vali fikle ka extension nikalgai
    const basename = path.basename(file.originalname, ext); // ya line file ka name nikalagi
    console.log("basename ehhre->>", basename);
    cb(null, `${basename}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({ storage });

export default upload;
