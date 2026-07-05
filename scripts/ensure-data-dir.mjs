import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "data");
fs.mkdirSync(dir, { recursive: true });
