import envSchema from "../schemas/env.schema.js";
import z from "zod";

const validateEnv = (env) => {
    const results = envSchema.safeParse(env);

    if (!results.success) {
        console.error("INvalid Environment variables: ");
        console.error(z.treeifyError(results.error));
        process.exit(1);
    }
    return results.data;
};

export default validateEnv;
