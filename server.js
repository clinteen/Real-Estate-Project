const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: "./config.env" });
console.log(process.env.NODE_ENV);

mongoose.connect(process.env.DATABASE).then((con) => {
  // console.log(con);
  console.log("DataBase Connected Successfully!!!");
});
