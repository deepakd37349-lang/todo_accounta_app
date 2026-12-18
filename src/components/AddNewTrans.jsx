
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5001/api/transactions";

function AddTransaction({ mode, transaction, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: "",
    transaction_date: "",
    description: "",
    amount: "",
    type: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (mode === "edit" && transaction) {
      setFormData({
        name: transaction.name ?? "",
        transaction_date: transaction.transaction_date
          ? new Date(transaction.transaction_date)
              .toISOString()
              .slice(0, 10)
          : "",
        description: transaction.description ?? "",
        amount: transaction.amount ?? "",
        type: transaction.type ?? "",
      });
    } else {
      setFormData({
        name: "",
        transaction_date: "",
        description: "",
        amount: "",
        type: "",
      });
    }

    setError("");
  }, [mode, transaction]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const isEditing = mode === "edit";

      if (isEditing && !transaction?.id) {
        throw new Error("Transaction ID is missing.");
      }

      const response = await fetch(
        isEditing
          ? `${API_URL}/${transaction.id}`
          : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            amount: Number(formData.amount),
            type: formData.type.toLowerCase(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Transaction failed.");
      }

      await onSuccess?.();
      onClose();

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="transaction-modal-backdrop">
      <section className="transaction-container">

        <h2 className="transaction-modal-title">
          {mode === "edit"
            ? "Edit Transaction"
            : "Add Transaction"}
        </h2>

        <form
          className="transaction-form"
          onSubmit={handleSubmit}
        >
          <label className="transaction-label--accent">
            Name
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Date
            <input
              type="date"
              name="transaction_date"
              value={formData.transaction_date}
              onChange={handleChange}
              required
            />
          </label>

          <label className="transaction-label--accent">
            Description
            <input
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
          </label>

          <label className="transaction-label--accent">
            Amount
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Type
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="">Select type</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>

          {error && <p className="error-message">{error}</p>}

          <button type="button" onClick={onClose}>
            Cancel
          </button>

          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : mode === "edit"
                ? "Update Transaction"
                : "Add Transaction"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default AddTransaction;
