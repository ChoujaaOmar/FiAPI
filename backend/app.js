
import dotenv from "dotenv";

import express from "express"
import v1Routers from "./src/routes/v1/index.routes.js";
import errorHandler from "./src/middlewares/errorHandler.middleware.js"
import { connect   }from "./src/config/postgres.config.js";

dotenv.config()

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/v1", v1Routers);


await connect();


app.use(errorHandler);


app.listen(3000, () => {
    console.log(`hi I'm listening`);
});


export default app