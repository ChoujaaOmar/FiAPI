import validateEnv from "../utils/validateEnv.js";
import dotenv from "dotenv";
dotenv.config();

const env = validateEnv(process.env);

export default env;
