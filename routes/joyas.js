import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { limits = 10, page = 1, order_by = "id_ASC" } = req.query;

    const [col, direction] = order_by.split("_");
    const offset = (page - 1) * limits;

    const query = `
      SELECT * FROM inventario
      ORDER BY ${col} ${direction}
      LIMIT $1 OFFSET $2
    `;

    const joyas = await pool.query(query, [limits, offset]);

    const hateoas = {
      total: joyas.rowCount,
      page: Number(page),
      limits: Number(limits),
      next: `/joyas?limits=${limits}&page=${
        Number(page) + 1
      }&order_by=${order_by}`,
      prev:
        Number(page) > 1
          ? `/joyas?limits=${limits}&page=${
              Number(page) - 1
            }&order_by=${order_by}`
          : null,
      items: joyas.rows.map((j) => ({
        ...j,
        link: `/joyas/${j.id}`,
      })),
    };

    res.json(hateoas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/filtros", async (req, res) => {
  try {
    const { precio_min, precio_max, categoria, metal } = req.query;

    let filtros = [];
    let values = [];

    if (precio_min) {
      values.push(precio_min);
      filtros.push(`precio >= $${values.length}`);
    }

    if (precio_max) {
      values.push(precio_max);
      filtros.push(`precio <= $${values.length}`);
    }

    if (categoria) {
      values.push(categoria);
      filtros.push(`categoria = $${values.length}`);
    }

    if (metal) {
      values.push(metal);
      filtros.push(`metal = $${values.length}`);
    }

    const sql = `
      SELECT * FROM inventario
      ${filtros.length ? "WHERE " + filtros.join(" AND ") : ""}
    `;

    const result = await pool.query(sql, values);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
