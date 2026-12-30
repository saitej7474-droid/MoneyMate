
console.log("MoneyMate dashboard.js loaded!");

// ==============================
// LOAD DASHBOARD DATA
// ==============================

async function loadDashboard() {
    try {
        const response = await fetch(
            "/api/transactions/dashboard/",
            {
                method: "GET",
                credentials: "same-origin"
            }
        );

        if (response.status === 401) {
            window.location.href = "/login/";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load dashboard data.");
        }

        const data = await response.json();

        console.log("Dashboard API response:", data);

        // Update summary cards
        document.getElementById("totalBalance").textContent =
            `₹${Number(data.balance).toFixed(2)}`;

        document.getElementById("totalIncome").textContent =
            `₹${Number(data.total_income).toFixed(2)}`;

        document.getElementById("totalExpenses").textContent =
            `₹${Number(data.total_expenses).toFixed(2)}`;

        document.getElementById("totalTransactions").textContent =
            data.total_transactions;

        // Update recent transactions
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

            const values = [
                transaction.category,
                transaction.description || "-",
                transaction.date,
                transaction.transaction_type,
                `₹${Number(transaction.amount).toFixed(2)}`
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Dashboard loading error:", error);

        document.getElementById("dashboardMessage").textContent =
            error.message;
    }
}


// ==============================
// LOGOUT FUNCTIONALITY
// ==============================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", async function () {

        try {
            const response = await fetch("/api/logout/", {
                method: "POST",
                credentials: "same-origin"
            });

            const data = await response.json();

            if (response.ok) {
                window.location.href = "/login/";
            } else {
                alert(data.message || "Logout failed.");
            }

        } catch (error) {
            console.error("Logout error:", error);
            alert("Something went wrong while logging out.");
        }

    });

}


// ==============================
// INITIALIZE DASHBOARD
// ==============================

loadDashboard();

