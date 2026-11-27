const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: "./config.env" });
console.log(process.env.NODE_ENV);

const app = require("./app");

mongoose.connect(process.env.CLOUD_DATABASE).then((con) => {
  // console.log(con);
  console.log("DataBase Connected Successfully!!!");
});

const port = process.env.PORT;

const server = app.listen(port, () => {
  console.log(`Running on port ${port}`);
});
