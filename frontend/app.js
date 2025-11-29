// Navigation
const navForm = document.getElementById("navForm");
const navAdmin = document.getElementById("navAdmin");
const formSection = document.getElementById("formSection");
const adminSection = document.getElementById("adminSection");

navForm.addEventListener("click", () => {
    formSection.classList.remove("hidden");
    adminSection.classList.add("hidden");
});

navAdmin.addEventListener("click", () => {
    formSection.classList.add("hidden");
    adminSection.classList.remove("hidden");
});

// Form submission with validation
const form = document.getElementById("requestForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
        name: document.getElementById("name").value.trim(),
        branch: document.getElementById("branch").value,
        block: document.getElementById("block").value,
        room: document.getElementById("room").value.trim(),
        issue: document.getElementById("issue").value.trim()
    };

    // Validation
    if(!data.branch || !data.block){
        alert("Please select branch and block.");
        return;
    }
    if(!/^\d+$/.test(data.room)){
        alert("Room number must be numeric.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if(response.ok){
            message.textContent = result.message;
            message.classList.remove("text-red-600");
            message.classList.add("text-green-600");
            form.reset();
        } else {
            message.textContent = "Error submitting request";
            message.classList.remove("text-green-600");
            message.classList.add("text-red-600");
        }

    } catch (error) {
        console.error(error);
        message.textContent = "Server error. Try again.";
        message.classList.remove("text-green-600");
        message.classList.add("text-red-600");
    }
});

// Admin panel
const tableBody = document.getElementById("requestsTable");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const currentPageSpan = document.getElementById("currentPage");

let currentPage = 1;
const rowsPerPage = 5;
let allRequests = [];

// Fetch requests
async function fetchRequests() {
    const response = await fetch("http://localhost:5000/requests");
    allRequests = await response.json();
    renderTable();
}

// Render table with pagination
function renderTable() {
    tableBody.innerHTML = "";

    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageData = allRequests.slice(start, end);

    pageData.forEach(req => {
        const row = document.createElement("tr");
        row.classList.add("border-b");

        let statusColor = "bg-yellow-100 text-yellow-800";
        if(req.status === "Approved") statusColor = "bg-green-100 text-green-800";
        if(req.status === "Rejected") statusColor = "bg-red-100 text-red-800";

        row.innerHTML = `
            <td class="py-2 px-4">${req.name}</td>
            <td class="py-2 px-4">${req.branch || "-"}</td>
            <td class="py-2 px-4">${req.block || "-"}</td>
            <td class="py-2 px-4">${req.room || "-"}</td>
            <td class="py-2 px-4">${req.issue}</td>
            <td class="py-2 px-4">${new Date(req.date).toLocaleString()}</td>
            <td class="py-2 px-4 font-semibold text-center ${statusColor} rounded">${req.status || "Pending"}</td>
            <td class="py-2 px-4 flex gap-2 justify-center">
                <button class="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded" onclick="updateStatus('${req._id}','Approved')">Approve</button>
                <button class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded" onclick="updateStatus('${req._id}','Rejected')">Reject</button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    currentPageSpan.textContent = currentPage;
}

// Update status with confirmation
async function updateStatus(id, status){
    if(!confirm(`Are you sure you want to ${status} this request?`)) return;

    await fetch(`http://localhost:5000/update/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
    });

    fetchRequests();
}

// Pagination buttons
prevPageBtn.addEventListener("click", () => {
    if(currentPage > 1){
        currentPage--;
        renderTable();
    }
});
nextPageBtn.addEventListener("click", () => {
    if(currentPage * rowsPerPage < allRequests.length){
        currentPage++;
        renderTable();
    }
});

// Auto-refresh every 5 seconds
setInterval(fetchRequests, 5000);
fetchRequests();
