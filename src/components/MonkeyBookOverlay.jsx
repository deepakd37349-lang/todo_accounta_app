
import { useEffect, useState } from "react";
import AddTransaction from "./AddNewTrans";


const API_URL = "http://localhost:5001/api/transactions";

function MonkeyBookTrans() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState("edit");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [searchValue, setSearchValue] = useState("");

  // GET ALL TRANSACTIONS
  const getTransactions = async () => {
    try {
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }

      const data = await response.json();
      setTransactions(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTransactions();
  }, []);

  // SEARCH
  const normalizedSearch = searchValue.trim().toLowerCase();

  const filteredTransactions = transactions.filter((item) =>
    [
      item.transaction_date,
      item.name,
      item.description,
      item.amount,
      item.type,
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(normalizedSearch)
    )
  );

  // EDIT
  const handleEdit = (item) => {
    setFormMode("edit");
    setSelectedTransaction(item);
    setShowForm(true);
  };

  // DELETE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete transaction");
      }

      setTransactions((prev) =>
        prev.filter((item) => item.id !== id)
      );

    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading transactions...</p>;

  if (error) {
    return (
      <div>
        <p>Error: {error}</p>
        <button onClick={getTransactions}>Try Again</button>
      </div>
    );
  }

  return (
    <section id="MonkeyBookTrans">
      <div className="monkey-book-panel">

        <div className="transaction-list-toolbar">
          <h1 className="monkey-book-title">
            Monkey Transactions
          </h1>

          <form
            className="transaction-search"
            role="search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label
              className="visually-hidden"
              htmlFor="transaction-search"
            >
              Search transactions
            </label>

            <input
              id="transaction-search"
              type="search"
              placeholder="Search by date, description, amount..."
              value={searchValue}
              onChange={(event) =>
                setSearchValue(event.target.value)
              }
            />

            {searchValue && (
              <button
                className="transaction-search-clear"
                type="button"
                onClick={() => setSearchValue("")}
              >
                Clear
              </button>
            )}
          </form>
        </div>

        <div className="transaction-table-wrap">
          <table className="balance-box">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Edit</th>
                <th>Delete</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.transaction_date
                      ? new Date(item.transaction_date).toLocaleDateString()
                      : "-"}
                  </td>

                  <td>{item.name}</td>

                  <td>{item.description || "-"}</td>

                  <td className="amount">
                    ₹{Number(item.amount).toFixed(2)}
                  </td>

                  <td>
                    <span
                      className={`type-badge ${
                        String(item.type).toLowerCase() === "income"
                          ? "type-badge--income"
                          : "type-badge--expense"
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>

                  <td>
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(item)}
                    >
                      Edit Transaction
                    </button>
                  </td>

                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete Transaction
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {transactions.length === 0 && (
          <p className="transaction-empty">
            No transactions found.
          </p>
        )}

        {transactions.length > 0 &&
          filteredTransactions.length === 0 && (
            <p className="transaction-empty">
              No transactions match "{searchValue.trim()}".
            </p>
          )}

        {showForm && (
          <AddTransaction
            mode={formMode}
            transaction={selectedTransaction}
            onClose={() => setShowForm(false)}
            onSuccess={() => {
              setShowForm(false);
              getTransactions();
            }}
          />
        )}

      </div>
    </section>
  );
}

export default MonkeyBookTrans;
