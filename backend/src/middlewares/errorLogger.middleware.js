import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const errorLogger = (err, req, res, next) => {
    const requestLogFile = path.join(__dirname, "../..", "logs", "errors.log");
    fs.mkdirSync(path.dirname(requestLogFile), { recursive: true });

    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error!";
    const method = req.method;
    const url = req.path;

    const details = err.details || "NONE";

    const line = `${method} ${url} => ${statusCode} ${message}\n`;
    fs.appendFile(requestLogFile, line, (err) => {
        if (err) console.log(err);
        else console.error(
            `\n======\n\nError: ${method} ${url} \nStatusCode: ${statusCode}\nMessage: ${message} \nDetails: ${details}\n\n======\n`,
        );
    });

    next(err);
};

export default errorLogger;
