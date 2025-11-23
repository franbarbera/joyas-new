import express from "express";
import { pool } from "./db.js";
import { router as joyasRouter } from "./routes/joyas.js";

const app = express();
app.use(express.json());

app.use(async (req, res, next) => {
  try {
    await pool.query(
      "INSERT INTO reports (route, method, occurred_at) VALUES ($1, $2, NOW())",
      [req.path, req.method]
    );
  } catch (e) {
    console.log("Error en middleware:", e.message);
  }
  next();
});

app.use("/joyas", joyasRouter);

app.listen(3000, () => console.log("Servidor andando en puerto 3000"));
