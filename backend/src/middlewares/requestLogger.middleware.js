import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import asyncHandler from "./asyncHandler.middleware";
// import generateNDigits from "../src/utils/generateNdigits";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const requestLogger = (req, res, next) => {

    const requestLogFile = path.join(__dirname,"../..", "logs", "requests.log");
    fs.mkdirSync(path.dirname(requestLogFile), {recursive: true})
    const time = Date().split(" ").slice(0, 5).join(" ");
    const start = Date.now();
    const method = req.method;
    const url = req.path;

    res.on("finish", () => {
        const durationMs = Date.now() - start;
        const status = res.statusCode;

       
        const line = `${time} ${method} ${url} ${durationMs}ms ${status}\n`;
        fs.appendFile(requestLogFile, line, (err) => {
            if (err) console.log(err);
            else console.log(line);
        });
    });

  

    next();
};
  //method
    //statusCode
    //originalUrl
    //body
    //params
    //
 // requestId: crypto.randomUUID(),
        // ip: req.ip,
        // fullUrl: req.originalUrl,
        // contentType: res.getHeader("content-Type"),
        // userAgent: req.headers["user-agent"],
        // userId: req.user?.userId,
        // dataIn: {
        //     query: req.query,
        //     params: req.params,
        //      body: req.body,
        // }

export default requestLogger;
