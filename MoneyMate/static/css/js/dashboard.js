
// LOAD DASHBOARD DATA
async function loadDashboard() {

    try {
        const response = await fetch("/api/transactions/dashboard/", {
            method: "GET",
            credentials: "same-origin"
        });

        const data = await response.json();

        if (response.status === 401) {
            window.location.href = "/login/";
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Failed to load dashboard");
        }

        // Display financial summary
        document.getElementById("totalBalance").textContent =
            `₹${Number(data.balance).toFixed(2)}`;

        document.getElementById("totalIncome").textContent =
            `₹${Number(data.total_income).toFixed(2)}`;

        document.getElementById("totalExpenses").textContent =
            `₹${Number(data.total_expenses).toFixed(2)}`;

        document.getElementById("totalTransactions").textContent =
            data.total_transactions;

        // Display recent transactions
        const table = document.getElementById("transactionsTable");

        table.innerHTML = "";

        if (data.recent_transactions.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5">No transactions found.</td>
                </tr>
            `;
            return;
        }

        data.recent_transactions.forEach(transaction => {

            const row = document.createElement("tr");

            const amountClass =
                transaction.transaction_type === "income"
                    ? "income-text"
                    : "expense-text";

            const sign =
                transaction.transaction_type === "income" ? "+" : "-";

            row.innerHTML = `
                <td>${escapeHTML(transaction.category)}</td>
                <td>${escapeHTML(transaction.description || "-")}</td>
                <td>${escapeHTML(transaction.date)}</td>
                <td>${escapeHTML(transaction.transaction_type)}</td>
                <td class="${amountClass}">
                    ${sign}₹${Number(transaction.amount).toFixed(2)}
                </td>
            `;

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        document.getElementById("dashboardMessage").textContent =
            "Unable to load dashboard data.";
    }
}


// ESCAPE HTML BEFORE DISPLAYING USER DATA
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// LOGOUT
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async function () {

        try {
            const response = await fetch("/api/logout/", {
                method: "POST",
                credentials: "same-origin"
            });

            if (response.ok) {
                window.location.href = "/login/";
            } else {
                alert("Logout failed. Please try again.");
            }

        } catch (error) {
            console.error("Logout error:", error);
        }
    });
}


// LOAD DATA WHEN PAGE OPENS
loadDashboard();
