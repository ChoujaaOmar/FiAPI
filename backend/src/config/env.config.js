import dotenv from "dotenv";
import {envSchema} from "../schemas/env.schema.js";
import { handleZodError } from "../errors/zodError.js";

dotenv.config();

function validate(env) {
  const results = envSchema.safeParse(env);

  if (!results.success) {
    const details = handleZodError(results.error);
    console.log("Invalid Environment Variables: \n");
    details.forEach(({ field, message }) => {
      console.log(field, "+> ", message);
    });

    process.exit(1);
  }

  return results.data;
}

export const env = validate(process.env);
