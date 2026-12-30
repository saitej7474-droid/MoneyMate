
// DOM ELEMENTS
const transactionForm = document.getElementById("transactionForm");
const categoryInput = document.getElementById("category");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("transactionType");
const descriptionInput = document.getElementById("description");
const dateInput = document.getElementById("date");
const transactionIdInput = document.getElementById("transactionId");

const table = document.getElementById("allTransactionsTable");
const message = document.getElementById("transactionMessage");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");


// CSRF TOKEN
const csrfToken = document.querySelector(
    '[name=csrfmiddlewaretoken]'
)?.value;


// HELPER: ESCAPE USER DATA
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// HELPER: API REQUEST
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
            ...(options.headers || {}),
            ...(options.method && options.method !== "GET"
                ? { "X-CSRFToken": csrfToken }
                : {})
        }
    });

    const data = await response.json();

    if (response.status === 401) {
        window.location.href = "/login/";
        throw new Error("Please log in again.");
    }

    if (!response.ok) {
        throw new Error(data.message || data.error || "Request failed.");
    }

    return data;
}


// LOAD CATEGORIES
async function loadCategories(selectedCategory = "") {
    try {
        const data = await apiRequest("/api/categories/list/");

        categoryInput.innerHTML =
            '<option value="">Select category</option>';

        data.categories.forEach(category => {
            const option = document.createElement("option");

            option.value = category.id;
            option.textContent =
                `${category.name} (${category.category_type})`;

            categoryInput.appendChild(option);
        });

        if (selectedCategory) {
            categoryInput.value = selectedCategory;
        }

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// LOAD ALL TRANSACTIONS
async function loadTransactions() {
    try {
        const data = await apiRequest("/api/transactions/list/");

        table.innerHTML = "";

        if (data.transactions.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">No transactions found.</td>
                </tr>
            `;
            return;
        }

        data.transactions.forEach(transaction => {
            const row = document.createElement("tr");

            const amountClass =
                transaction.transaction_type === "income"
                    ? "income-text"
                    : "expense-text";

            row.innerHTML = `
                <td>${escapeHTML(transaction.category)}</td>
                <td class="${amountClass}">
                    ₹${Number(transaction.amount).toFixed(2)}
                </td>
                <td>${escapeHTML(transaction.transaction_type)}</td>
                <td>${escapeHTML(transaction.description || "-")}</td>
                <td>${escapeHTML(transaction.date)}</td>
                <td>
                    <button type="button"
                        onclick="editTransaction(${Number(transaction.id)})">
                        Edit
                    </button>

                    <button type="button"
                        onclick="deleteTransaction(${Number(transaction.id)})">
                        Delete
                    </button>
                </td>
            `;

            table.appendChild(row);
        });

    } catch (error) {
        table.innerHTML = `
            <tr>
                <td colspan="6">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}


// ADD OR UPDATE TRANSACTION
transactionForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const id = transactionIdInput.value;

    const transactionData = {
        category: categoryInput.value,
        amount: amountInput.value,
        transaction_type: typeInput.value,
        description: descriptionInput.value,
        date: dateInput.value
    };

    const url = id
        ? `/api/transactions/${id}/update/`
        : "/api/transactions/";

    try {
        const data = await apiRequest(url, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(transactionData)
        });

        message.textContent = data.message;
        message.style.color = "green";

        resetForm();
        await loadTransactions();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});


// EDIT TRANSACTION
async function editTransaction(id) {
    try {
        const data = await apiRequest("/api/transactions/list/");

        const transaction = data.transactions.find(
            item => item.id === id
        );

        if (!transaction) {
            throw new Error("Transaction not found.");
        }

        transactionIdInput.value = transaction.id;

        await loadCategories(transaction.category_id);

        amountInput.value = transaction.amount;
        typeInput.value = transaction.transaction_type;
        descriptionInput.value = transaction.description;
        dateInput.value = transaction.date;

        document.getElementById("formTitle").textContent =
            "Edit Transaction";

        submitBtn.textContent = "Update Transaction";
        cancelEditBtn.hidden = false;

        transactionForm.scrollIntoView({ behavior: "smooth" });

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// DELETE TRANSACTION
async function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    try {
        const data = await apiRequest(
            `/api/transactions/${id}/delete/`,
            { method: "DELETE" }
        );

        message.textContent = data.message;
        message.style.color = "green";

        await loadTransactions();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// RESET FORM
function resetForm() {
    transactionForm.reset();
    transactionIdInput.value = "";

    document.getElementById("formTitle").textContent =
        "Add Transaction";

    submitBtn.textContent = "Add Transaction";
    cancelEditBtn.hidden = true;
}


// CANCEL EDIT
cancelEditBtn.addEventListener("click", resetForm);


// LOGOUT
document.getElementById("logoutBtn").addEventListener(
    "click",
    async function () {
        try {
            await apiRequest("/api/logout/", {
                method: "POST"
            });

            window.location.href = "/login/";

        } catch (error) {
            alert(error.message);
        }
    }
);


// INITIAL LOAD
loadCategories();
loadTransactions();
