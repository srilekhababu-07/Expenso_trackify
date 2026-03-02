document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("expense-form");
    const list = document.getElementById("expense-list");
    const totalDisplay = document.getElementById("total-amount");
    const filter = document.getElementById("filter-category");
    const downloadBtn = document.getElementById("download-btn");
    const toggleBtn = document.getElementById("theme-toggle");

    let expenses = [];

    // AUTO SET TODAY DATE
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("expense-date").value = today;

    // DARK MODE TOGGLE
    toggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark");

        if (document.body.classList.contains("dark")) {
            toggleBtn.textContent = "☀ Light Mode";
        } else {
            toggleBtn.textContent = "🌙 Dark Mode";
        }
    });

    // ADD EXPENSE
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("expense-name").value.trim();
        const amount = parseFloat(document.getElementById("expense-amount").value);
        const category = document.getElementById("expense-category").value;
        const date = document.getElementById("expense-date").value;

        if (!name || !amount || !category || !date) {
            alert("Fill all fields");
            return;
        }

        const expense = {
            id: Date.now(),
            name,
            amount,
            category,
            date
        };

        expenses.push(expense);
        render(expenses);
        updateTotal();
        form.reset();

        // Reset date again to today after reset
        document.getElementById("expense-date").value = today;
    });

    // DELETE & EDIT
    list.addEventListener("click", (e) => {

        const id = Number(e.target.dataset.id);

        if (e.target.classList.contains("delete")) {
            expenses = expenses.filter(exp => exp.id !== id);
            render(expenses);
            updateTotal();
        }

        if (e.target.classList.contains("edit")) {
            const exp = expenses.find(exp => exp.id === id);

            document.getElementById("expense-name").value = exp.name;
            document.getElementById("expense-amount").value = exp.amount;
            document.getElementById("expense-category").value = exp.category;
            document.getElementById("expense-date").value = exp.date;

            expenses = expenses.filter(exp => exp.id !== id);
            render(expenses);
            updateTotal();
        }
    });

    // FILTER
    filter.addEventListener("change", () => {
        if (filter.value === "All") {
            render(expenses);
        } else {
            const filtered = expenses.filter(exp => exp.category === filter.value);
            render(filtered);
        }
    });

    // RENDER TABLE
    function render(data) {
        list.innerHTML = "";

        data.forEach(exp => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${exp.name}</td>
                <td>${exp.amount.toFixed(2)}</td>
                <td>${exp.category}</td>
                <td>${exp.date}</td>
                <td>
                    <button class="edit" data-id="${exp.id}">Edit</button>
                    <button class="delete" data-id="${exp.id}">Delete</button>
                </td>
            `;

            list.appendChild(row);
        });
    }

    // UPDATE TOTAL
    function updateTotal() {
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        totalDisplay.textContent = total.toFixed(2);
    }

    // DOWNLOAD ALL EXPENSES
    downloadBtn.addEventListener("click", () => {

        if (typeof XLSX === "undefined") {
            alert("Excel library not loaded!");
            return;
        }

        if (expenses.length === 0) {
            alert("No expenses added");
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(expenses);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "All Expenses");

        const now = new Date();
        const timestamp =
            now.getFullYear() +
            String(now.getMonth() + 1).padStart(2, "0") +
            String(now.getDate()).padStart(2, "0") + "_" +
            String(now.getHours()).padStart(2, "0") +
            String(now.getMinutes()).padStart(2, "0") +
            String(now.getSeconds()).padStart(2, "0");

        XLSX.writeFile(workbook, `All_Expenses_${timestamp}.xlsx`);
    });

});