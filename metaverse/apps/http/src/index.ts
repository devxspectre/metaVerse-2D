import express from "express";
import { router } from "./routes/v1/index.js";
import client from "@repo/db/client";
const app = express();
app.use(express.json());
app.get("/", (req, res) => {
  return res.json({
    message: "Server running healthy",
  });
});
app.use("/api/v1/", router);
app.listen(process.env.PORT || 3000);
