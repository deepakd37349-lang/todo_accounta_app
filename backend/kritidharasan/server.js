import express from "express";
import cors from "cors";
import pool from "./db.js";

const app = express();
const transactionTable = "public.hextorq_transactions";
const transactionFields = `
  id,
  transaction_name AS name,
  amount,
  description,
  created_at AS transaction_date,
  transaction_type AS type
`;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

function sendDatabaseError(res, action, error) {
  console.error(`Failed to ${action}:`, error);
  return res.status(500).json({ message: `Failed to ${action}` });
}

function isValidId(id) {
  return /^[1-9]\d*$/.test(id) &&
    BigInt(id) <= BigInt("9223372036854775807");
}

function parseTransaction(body, requireDate = false) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const amount = Number(body?.amount);
  const type = typeof body?.type === "string"
    ? body.type.trim().toLowerCase()
    : "";
  const description = body?.description;
  const transactionDate = body?.transaction_date;
  const hasDate = transactionDate !== undefined &&
    transactionDate !== null &&
    transactionDate !== "";
  const validDate = !hasDate ||
    (typeof transactionDate === "string" &&
      !Number.isNaN(Date.parse(transactionDate)));

  if (
    !name ||
    name.length > 100 ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 9999999999.99 ||
    !["income", "expense"].includes(type) ||
    (description !== undefined &&
      description !== null &&
      typeof description !== "string") ||
    !validDate ||
    (requireDate && !hasDate)
  ) {
    return null;
  }

  return {
    name,
    amount,
    description: typeof description === "string" && description.trim()
      ? description.trim()
      : null,
    type,
    transactionDate: hasDate ? transactionDate : null,
  };
}

app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS time");
    return res.status(200).json({
      message: "Database connected successfully",
      time: result.rows[0].time,
    });
  } catch (error) {
    return sendDatabaseError(res, "connect to the database", error);
  }
});

app.get("/api/transactions", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${transactionFields}
       FROM ${transactionTable}
       ORDER BY created_at DESC NULLS LAST, id DESC`
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    return sendDatabaseError(res, "fetch transactions", error);
  }
});

app.get("/api/transactions/:id", async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ message: "Invalid transaction ID" });
  }

  try {
    const result = await pool.query(
      `SELECT ${transactionFields}
       FROM ${transactionTable}
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    return sendDatabaseError(res, "fetch transaction", error);
  }
});

app.post("/api/transactions", async (req, res) => {
  const transaction = parseTransaction(req.body);
  if (!transaction) {
    return res.status(400).json({
      message: "Invalid name, amount, description, date, or type",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO ${transactionTable}
         (transaction_name, amount, description, transaction_type, created_at)
       VALUES ($1, $2, $3, $4, COALESCE($5::timestamp, LOCALTIMESTAMP))
       RETURNING ${transactionFields}`,
      [
        transaction.name,
        transaction.amount,
        transaction.description,
        transaction.type,
        transaction.transactionDate,
      ]
    );

    return res.status(201).json({
      message: "Transaction added successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    return sendDatabaseError(res, "add transaction", error);
  }
});

app.put("/api/transactions/:id", async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ message: "Invalid transaction ID" });
  }

  const transaction = parseTransaction(req.body, true);
  if (!transaction) {
    return res.status(400).json({
      message: "Invalid name, amount, description, date, or type",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE ${transactionTable}
       SET transaction_name = $1,
           amount = $2,
           description = $3,
           transaction_type = $4,
           created_at = $5::timestamp
       WHERE id = $6
       RETURNING ${transactionFields}`,
      [
        transaction.name,
        transaction.amount,
        transaction.description,
        transaction.type,
        transaction.transactionDate,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({
      message: "Transaction updated successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    return sendDatabaseError(res, "update transaction", error);
  }
});

app.delete("/api/transactions/:id", async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ message: "Invalid transaction ID" });
  }

  try {
    const result = await pool.query(
      `DELETE FROM ${transactionTable}
       WHERE id = $1
       RETURNING ${transactionFields}`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({
      message: "Transaction deleted successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    return sendDatabaseError(res, "delete transaction", error);
  }
});

const port = process.env.PORT ? Number(process.env.PORT) : 5001;
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port");
}

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
