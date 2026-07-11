import dotenv from "dotenv";
dotenv.config();
import express from "express";
import gradesRouter from "./routes/grades.mjs";


const app = express();
app.use(express.json());

app.use("/grades", gradesRouter);

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running on port 3000");
});