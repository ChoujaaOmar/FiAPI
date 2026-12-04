import envSchema from "../schemas/env.schema.js";
import formatZodError from "./formatZodError.js";

const validateEnv = (env) => {
    const results = envSchema.safeParse(env);

    if (!results.success) {
        const details = formatZodError(results.error)
        console.log('Invalid Environment Variables: \n')
        details.forEach(({field, message}) => {
            console.log(field, "+> ", message)
        });
        process.exit(1);
    }

    return results.data;
};

export default validateEnv;
