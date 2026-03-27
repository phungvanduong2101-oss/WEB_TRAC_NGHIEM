// ===============================
// MON HOC ADMIN JS
// ===============================

document.addEventListener("DOMContentLoaded", () => {

const tbody = document.querySelector("tbody");
const addBtn = document.querySelector(".btn-add");

const deleteModal = document.getElementById("deleteModal");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");

const addModal = document.getElementById("addModal");
const confirmAdd = document.getElementById("confirmAdd");
const cancelAdd = document.getElementById("cancelAdd");

const editModal = document.getElementById("editModal");
const confirmEdit = document.getElementById("confirmEdit");
const cancelEdit = document.getElementById("cancelEdit");


// ===============================
// FILTER VARIABLES
// ===============================

let currentEditId = null;
let currentDeleteId = null;

let keyword = "";
let dateFrom = "";
let dateTo = "";
let sort = "newest";
let creator_id = "";
// Lấy query string từ URL hiện tại

// ===============================
// TABLE EVENTS
// ===============================

function bindTableEvents() {

    document.querySelectorAll(".btn-edit").forEach(btn => {
        btn.onclick = () => {
            currentEditId = btn.dataset.id;
            document.getElementById("editMonHoc").value =
                btn.parentElement.parentElement.children[1].textContent;

            editModal.style.display = "flex";
        };
    });

    document.querySelectorAll(".btn-delete").forEach(btn => {
        btn.onclick = () => {
            currentDeleteId = btn.dataset.id;
            deleteModal.style.display = "flex";
        };
    });
}


// ===============================
// FILTER BUTTONS
// ===============================

const applyBtn = document.getElementById("applySubjectFilter");
const resetBtn = document.getElementById("resetSubjectFilter");

applyBtn.onclick = () => {

    keyword = document.getElementById("subjectSearch").value.trim();
    dateFrom = document.getElementById("dateFrom").value;
    dateTo = document.getElementById("dateTo").value;
    sort = document.getElementById("sortSubject").value;
    creator_id = document.getElementById("createdBy").value;  

    window.location.href =(`/admin/monhoc?keyword=${keyword}&dateFrom=${dateFrom}&dateTo=${dateTo}&sort=${sort}&createdBy=${creator_id}`);
};

resetBtn.onclick = () => {

    document.getElementById("subjectSearch").value = "";
    document.getElementById("dateFrom").value = "";
    document.getElementById("dateTo").value = "";
    document.getElementById("sortSubject").value = "newest";

    keyword = "";
    dateFrom = "";
    dateTo = "";
    sort = "newest";
    creator_id = "";

    window.location.href = "/admin/monhoc";

};


// ===============================
// ADD
// ===============================

addBtn.onclick = () => {
    addModal.style.display = "flex";
};

cancelAdd.onclick = () => {
    addModal.style.display = "none";
};

confirmAdd.onclick = async () => {

    const name = document.getElementById("addMonHoc").value;

    if (!name) {
        await showToast("Vui lòng nhập tên môn học", "error");
        return;
    }

    const res = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
    });

    const data = await res.json();

    if (!data.success) {
       await showToast(data.message, "error");
        return;
    }

   await showToast("Thêm thành công", "success");
    addModal.style.display = "none";
    window.location.href = "/admin/monhoc";
};


// ===============================
// EDIT
// ===============================

cancelEdit.onclick = () => {
    editModal.style.display = "none";
};

confirmEdit.onclick = async () => {

    const name = document.getElementById("editMonHoc").value;

    const res = await fetch(`/api/subjects/${currentEditId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
    });

    const data = await res.json();

    if (!data.success) {
       await showToast(data.message, "error");
        return;
    }

    await showToast("Cập nhật thành công", "success");
    editModal.style.display = "none";
    window.location.href = `/admin/monhoc`;
};


// ===============================
// DELETE
// ===============================

cancelDelete.onclick = () => {
    deleteModal.style.display = "none";
};

confirmDelete.onclick = async () => {

    const res = await fetch(`/api/subjects/${currentDeleteId}`, {
        method: "DELETE"
    });

    const data = await res.json();

    if (!data.success) {
        await showToast(data.message, "error");
        return;
    }

    await showToast("Xóa thành công", "success");
    deleteModal.style.display = "none";
   window.location.href = `/admin/monhoc`;
};


// ===============================
// TOAST
// ===============================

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
            }, 200); // 300ms khớp với transition
        }, duration);
    });
}


// ===============================
// INIT
// ===============================

bindTableEvents();

}); // End DOMContentLoaded
