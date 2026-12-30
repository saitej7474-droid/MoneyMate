
console.log("MoneyMate categories.js loaded!");

// DOM ELEMENTS
const categoryForm = document.getElementById("categoryForm");
const categoryId = document.getElementById("categoryId");
const categoryName = document.getElementById("categoryName");
const categoryType = document.getElementById("categoryType");

const categoriesTable = document.getElementById("categoriesTable");
const categoryMessage = document.getElementById("categoryMessage");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const csrfToken = document.querySelector(
    '[name=csrfmiddlewaretoken]'
)?.value;


// API REQUEST HELPER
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
        throw new Error(
            data.message || data.error || "Something went wrong."
        );
    }

    return data;
}


// DISPLAY CATEGORIES
async function loadCategories() {

    try {

        const data = await apiRequest("/api/categories/list/");

        categoriesTable.innerHTML = "";

        if (!data.categories || data.categories.length === 0) {
            categoriesTable.innerHTML = `
                <tr>
                    <td colspan="3">No categories found.</td>
                </tr>
            `;
            return;
        }

        data.categories.forEach(category => {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = category.name;

            const typeCell = document.createElement("td");
            typeCell.textContent = category.category_type;

            const actionCell = document.createElement("td");

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => {
                editCategory(category);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => {
                deleteCategory(category.id);
            });

            actionCell.append(editBtn, deleteBtn);

            row.append(nameCell, typeCell, actionCell);

            categoriesTable.appendChild(row);
        });

    } catch (error) {

        console.error("Category loading error:", error);

        categoriesTable.innerHTML = `
            <tr>
                <td colspan="3">Unable to load categories.</td>
            </tr>
        `;
    }
}


// ADD OR UPDATE CATEGORY
categoryForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const id = categoryId.value;

    const categoryData = {
        name: categoryName.value.trim(),
        category_type: categoryType.value
    };

    const url = id
        ? `/api/categories/${id}/update/`
        : "/api/categories/";

    try {

        const data = await apiRequest(url, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(categoryData)
        });

        categoryMessage.textContent =
            data.message || "Category saved successfully.";

        categoryMessage.style.color = "green";

        resetForm();

        await loadCategories();

    } catch (error) {

        categoryMessage.textContent = error.message;
        categoryMessage.style.color = "red";
    }
});


// EDIT CATEGORY
function editCategory(category) {

    categoryId.value = category.id;
    categoryName.value = category.name;
    categoryType.value = category.category_type;

    document.getElementById("formTitle").textContent =
        "Edit Category";

    submitBtn.textContent = "Update Category";
    cancelEditBtn.hidden = false;

    categoryForm.scrollIntoView({ behavior: "smooth" });
}


// DELETE CATEGORY
async function deleteCategory(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {

        const data = await apiRequest(
            `/api/categories/${id}/delete/`,
            { method: "DELETE" }
        );

        categoryMessage.textContent =
            data.message || "Category deleted successfully.";

        categoryMessage.style.color = "green";

        await loadCategories();

    } catch (error) {

        categoryMessage.textContent = error.message;
        categoryMessage.style.color = "red";
    }
}


// RESET FORM
function resetForm() {

    categoryForm.reset();

    categoryId.value = "";

    document.getElementById("formTitle").textContent =
        "Add Category";

    submitBtn.textContent = "Add Category";

    cancelEditBtn.hidden = true;
}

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
