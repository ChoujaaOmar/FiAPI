const app = require("./app")

connectDBs(); 

app.listen(3000, () => {
    console.log(`hi I'm listening`);
});
