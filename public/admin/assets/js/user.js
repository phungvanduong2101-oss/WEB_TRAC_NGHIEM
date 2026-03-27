let selectedRow = null;

let currentPage = 1;


// =======================
// FILTER STATE
// =======================
let keyword = "";
let roleFilter = "";
let statusFilter = "";
let dateFrom = "";
let dateTo = "";
let sortBy = "newest";

// =======================
// ELEMENTS
// =======================
const dataTable = document.querySelector("tbody");

const editModal = document.getElementById("editModal");
const confirmEdit = document.getElementById("confirmEdit");
const cancelEdit = document.getElementById("cancelEdit");

const editDisplayName = document.getElementById("editDisplayName");
const editEmail = document.getElementById("editEmail");
const editRole = document.getElementById("editRole");

const confirmModal = document.getElementById("confirmModal");
const confirmYes = document.getElementById("confirmYes");
const confirmNo = document.getElementById("confirmNo");
const confirmText = document.getElementById("confirmText");

// Filter elements
const btnApply = document.getElementById("applyFilterBtn");
const btnReset = document.getElementById("resetFilterBtn");

const searchInput = document.getElementById("searchInput");
const roleSelect = document.getElementById("roleSelect");
const statusSelect = document.getElementById("statusSelect");
const dateFromInput = document.getElementById("dateFrom");
const dateToInput = document.getElementById("dateTo");
const sortSelect = document.getElementById("sortSelect");

// =======================
// APPLY FILTER
// =======================
btnApply.addEventListener("click", () => {

    keyword = searchInput.value.trim();
    roleFilter = roleSelect.value;
    statusFilter = statusSelect.value;
    dateFrom = dateFromInput.value;
    dateTo = dateToInput.value;
    sortBy = sortSelect.value;
    window.location.href = `/admin/user?keyword=${keyword}&role=${roleFilter}&status=${statusFilter}&dateFrom=${dateFrom}&dateTo=${dateTo}&sort=${sortBy}`;
});

// =======================
// RESET FILTER
// =======================
btnReset.addEventListener("click", () => {

    searchInput.value = "";
    roleSelect.value = "";
    statusSelect.value = "";
    dateFromInput.value = "";
    dateToInput.value = "";
    sortSelect.value = "newest";

    keyword = "";
    roleFilter = "";
    statusFilter = "";
    dateFrom = "";
    dateTo = "";
    sortBy = "newest";

    currentPage = 1;
    window.location.href = `/admin/user`;
});

// =======================
// TABLE ACTIONS
// =======================
dataTable.addEventListener("click", async (e) => {

    const row = e.target.closest("tr");
    if (!row) return;

    const userId = row.querySelector("td").textContent.trim();

    // EDIT
    if (e.target.classList.contains("btn-edit")) {

        selectedRow = row;

        const cells = row.querySelectorAll("td");

        editDisplayName.value = cells[1].textContent.trim();
        editEmail.value = cells[2].textContent.trim();
        editRole.value = cells[3].textContent.trim();

        editModal.style.display = "flex";
    }

    // LOCK
    if (e.target.classList.contains("btn-delete")) {

        showConfirm("Bạn có chắc muốn khóa tài khoản này?", async () => {

            const res = await fetch(`/api/users/${userId}/lock`, {
                method: "PATCH"
            });

            const result = await res.json();

            if (!result.success) {
                return await showToast("Khóa tài khoản thất bại", "error");
            }

           await showToast("Tài khoản đã bị khóa", "success");
            window.location.href = `/admin/user`;
        });
    }

    // UNLOCK
    if (e.target.classList.contains("btn-unlock")) {

        showConfirm("Bạn có chắc muốn mở khóa tài khoản này?", async () => {

            const res = await fetch(`/api/users/${userId}/unlock`, {
                method: "PATCH"
            });

            const result = await res.json();

            if (!result.success) {
                return await showToast("Mở khóa thất bại", "error");
            }

            await showToast("Tài khoản đã được mở khóa", "success");
            window.location.href = `/admin/user`;
        });
    }
});

// =======================
// UPDATE USER
// =======================
confirmEdit.onclick = async () => {

    if (!selectedRow) return;

    const userId = selectedRow.querySelector("td").textContent.trim();

    const res = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            display_name: editDisplayName.value,
            email: editEmail.value,
            role: editRole.value
        })
    });

    const result = await res.json();

    if (!result.success) {
        return awaitshowToast("Cập nhật thất bại", "error");
    }

    await showToast("Cập nhật thành công", "success");

    editModal.style.display = "none";
    window.location.href = `/admin/user`;
};

cancelEdit.onclick = () => {
    editModal.style.display = "none";
};

// =======================
// CONFIRM MODAL
// =======================
let confirmCallback = null;

function showConfirm(message, callback) {
    confirmText.textContent = message;
    confirmCallback = callback;
    confirmModal.style.display = "flex";
}

confirmYes.onclick = () => {
    confirmModal.style.display = "none";
    if (confirmCallback) confirmCallback();
};

confirmNo.onclick = () => {
    confirmModal.style.display = "none";
};

// =======================
// TOAST
// =======================
function showToast(message, type = "success", duration = 2000) {
    return new Promise((resolve) => {
        const toast = document.createElement("div");
        const bg = type === "success" ? "#22c55e" : "#ef4444";

        toast.textContent = message;
        toast.style = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bg};
            color: white;
            padding: 12px 18px;
            border-radius: 6px;
            z-index: 9999;
            opacity: 0;
            transition: 0.3s;
        `;

        document.body.appendChild(toast);

        // Fade in
        setTimeout(() => {
            toast.style.opacity = "1";
        }, 10);

        // Fade out sau duration
        setTimeout(() => {
            toast.style.opacity = "0";
            setTimeout(() => {
                toast.remove();
                resolve(); // toast xong, resolve Promise
            }, 100); // 300ms khớp với transition
        }, duration);
    });
}

// =======================
// INIT
// =======================
document.addEventListener("DOMContentLoaded", () => {
    
});