// /admin/assets/js/exams.js
// ===============================
// EXAMS ADMIN - FULL JS
// ===============================

// ===== DOM =====
const tbody = document.querySelector("tbody");

const addButton = document.getElementById("addButton");

const examModal = document.getElementById("examModal");
const confirmAdd = document.getElementById("confirmAdd");
const cancelAdd = document.getElementById("cancelAdd");

const deleteModal = document.getElementById("deleteModal");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");

const editExamModal = document.getElementById("editExamModal");
const confirmEdit = document.getElementById("confirmEdit");
const cancelEdit = document.getElementById("cancelEdit");

const statusFilter = document.getElementById("statusFilter"); // filter dropdown
const pdfInput = document.getElementById("pdfInput");
const pdfPreview = document.getElementById("pdfPreview");

const btnSearch = document.querySelector(".btn-search");

const subjectSelectForAdd = document.getElementById("subjectSelect"); // add modal select
const subjectFilterSelect = document.getElementById("subjectFilter"); // filter select
const questionCountInput = document.getElementById("questionCount");
const answerBox = document.getElementById("answerBox");

const editSubjectSelect = document.getElementById("editSubjectSelect");
const pdfEditInput = document.getElementById("editPdfInput");
const pdfEditPreview = document.getElementById("editPdfPreview");
const editQuestionCountInput = document.getElementById("editQuestionCount");
const editAnswerBox = document.getElementById("editAnswerBox");

const examSearchInput = document.getElementById("examSearch");
const dateFromInput = document.getElementById("dateFrom");
const dateToInput = document.getElementById("dateTo");
const sortExamSelect = document.getElementById("sortExam");
const applyExamFilterBtn = document.getElementById("applyExamFilter");
const resetExamFilterBtn = document.getElementById("resetExamFilter");
const createdByFilterSelect = document.getElementById("createdBy");
// ===== STATE =====
let currentDeleteId = null;
let currentEditId = null;

let keyword = "";
let subjectId = "";
let status = "";
let dateFrom = "";
let dateTo = "";
let sort = "newest";
let createdBy = "";
let currentPage = 1;
let totalPages = 1;

// ===== HELPERS =====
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

async function safeJson(res) {
    try {
        return await res.json();
    } catch (err) {
        return { success: false, message: "Invalid JSON response" };
    }
}

// ===== TABLE EVENTS =====
function bindTableEvents() {
    document.querySelectorAll(".btn-delete").forEach(btn => {
        btn.onclick = () => {
            currentDeleteId = btn.dataset.id;
            deleteModal.style.display = "flex";
        };
    });

    document.querySelectorAll(".btn-edit").forEach(btn => {
        btn.onclick = () => {
            currentEditId = btn.dataset.id;
            openEditModal(currentEditId);
        };
    });
}


// ===== SUBJECTS LOADING =====
async function LoadSubjectsForAdd() {
    try {
        subjectSelectForAdd.innerHTML = `<option value="">-- Chọn môn học --</option>`;
        const res = await fetch("/api/subjects?page=1"); // backend should accept this
        const data = await safeJson(res);
        if (!data.success) {
            showToast("Failed to load subjects", "error");
            return;
        }
        const subjects = data.subjects || data.data || [];
        subjects.forEach(s => {
            const option = document.createElement("option");
            option.value = s.id;
            option.textContent = s.name;
            subjectSelectForAdd.appendChild(option);
        });
    } catch (err) {
        console.error("LoadSubjectsForAdd error:", err);
        await showToast("Error loading subjects", "error");
    }
}


async function LoadSubjectsForEdit() {
    try {
        editSubjectSelect.innerHTML = `<option value="">-- Chọn môn học --</option>`;
        const res = await fetch("/api/subjects?page=1");
        const data = await safeJson(res);
        if (!data.success) {
            showToast("Failed to load subjects", "error");
            return;
        }
        const subjects = data.subjects || data.data || [];
        subjects.forEach(s => {
            const option = document.createElement("option");
            option.value = s.id;
            option.textContent = s.name;
            editSubjectSelect.appendChild(option);
        });
    } catch (err) {
        console.error("LoadSubjectsForEdit error:", err);
        await showToast("Error loading subjects", "error");
    }
}

// ===== OPEN EDIT MODAL (fetch exam details) =====
async function openEditModal(id) {
    try {
        editExamModal.style.display = "flex";
        await LoadSubjectsForEdit();

        // fetch exam detail
        const res = await fetch(`/api/exams/${id}`);
        const data = await safeJson(res);
        if (!data.success) {
            showToast(data.message || "Failed to fetch exam details", "error");
            return;
        }
        const exam = data.data || data.exam || {};

        document.getElementById("editExamId").value = exam.id || id;
        document.getElementById("editTitle").value = exam.title || "";
        editSubjectSelect.value = exam.subject_id || "";
        document.getElementById("editQuestionCount").value = exam.total_questions || 0;
        document.getElementById("editMinutes").value = exam.duration_minutes || 0;
        document.getElementById("editStatus").value = exam.status || "published";

        // PDF preview (if url)
        pdfEditPreview.src = exam.pdf_url || "";

        // build answer selects
        editAnswerBox.innerHTML = "";
        const qCount = parseInt(document.getElementById("editQuestionCount").value) || 0;
        const answerKey = exam.answer_key || ""; // expected string e.g. "ABCD..."
        for (let i = 1; i <= qCount; i++) {
            const wrapper = document.createElement("div");
            wrapper.style.marginBottom = "8px";
            wrapper.innerHTML = `<b style="display:block;margin-bottom:6px">Câu hỏi ${i}</b>`;
            const select = document.createElement("select");
            ["A", "B", "C", "D"].forEach(opt => {
                const o = document.createElement("option");
                o.value = opt;
                o.textContent = opt;
                select.appendChild(o);
            });
            select.value = (answerKey[i - 1]) || "A";
            wrapper.appendChild(select);
            editAnswerBox.appendChild(wrapper);
        }
    } catch (err) {
        console.error("openEditModal error:", err);
        await showToast("Error opening edit modal", "error");
    }
}

// ===== ADD EXAM =====
addButton.onclick = async () => {
    examModal.style.display = "flex";
    // load subjects for add modal
    await LoadSubjectsForAdd();
    // reset fields
    document.getElementById("title").value = "";
    subjectSelectForAdd.value = "";
    questionCountInput.value = "";
    document.getElementById("time").value = "";
    document.getElementById("status").value = "published";
    answerBox.innerHTML = "";
    pdfPreview.src = "";
};

cancelAdd.onclick = () => {
    examModal.style.display = "none";
};

pdfInput.onchange = () => {
    const file = pdfInput.files[0];
    if (!file) return;
    pdfPreview.src = URL.createObjectURL(file);
};

// build answer boxes on input
if (questionCountInput) {
    questionCountInput.oninput = () => {
        answerBox.innerHTML = "";
        const value = parseInt(questionCountInput.value);
        if (isNaN(value) || value <= 0) {
            answerBox.textContent = "Số lượng câu hỏi không hợp lệ";
            return;
        }
        for (let i = 1; i <= value; i++) {
            const wrapper = document.createElement("div");
            wrapper.style.marginBottom = "8px";
            wrapper.innerHTML = `
                <b style="display:block;margin-bottom:6px">Câu hỏi ${i}</b>
            `;
            const select = document.createElement("select");
            ["A", "B", "C", "D"].forEach(opt => {
                const o = document.createElement("option");
                o.value = opt;
                o.textContent = opt;
                select.appendChild(o);
            });
            wrapper.appendChild(select);
            answerBox.appendChild(wrapper);
        }
    };
}

// confirm add
confirmAdd.onclick = async () => {
    try {
        const title = document.getElementById("title").value.trim();
        const subject_id = subjectSelectForAdd.value;
        const total_questions = parseInt(questionCountInput.value) || 0;
        const duration_minutes = parseInt(document.getElementById("time").value) || 0;
        const statusVal = document.getElementById("status").value || "published";
        const selects = answerBox.querySelectorAll("select");
        const answer_key = Array.from(selects).map(s => s.value).join("");
        const filePDF = pdfInput.files[0];

        if (!title || !subject_id || !total_questions || !duration_minutes || !filePDF) {
           await showToast("Vui lòng điền đầy đủ thông tin và chọn file PDF", "error");
            return;
        }

        const formData = new FormData();
        formData.append("title", title);
        formData.append("subject_id", subject_id);
        formData.append("total_questions", total_questions);
        formData.append("duration_minutes", duration_minutes);
        formData.append("status", statusVal);
        formData.append("answer_key", answer_key);
        formData.append("pdf", filePDF);

        const res = await fetch("/api/exams", {
            method: "POST",
            body: formData
        });
        const data = await safeJson(res);
        if (data.success) {
           await showToast("Thêm đề thi thành công", "success");
            examModal.style.display = "none";
           window.location.reload();
        } else {
           await showToast(data.message || "Thêm đề thi thất bại", "error");
        }
    } catch (err) {
        console.error("confirmAdd error:", err);
       await showToast("Thêm đề thi thất bại", "error");
    } 
};

// ===== EDIT EXAM =====
cancelEdit.onclick = () => {
    editExamModal.style.display = "none";
};

pdfEditInput.onchange = () => {
    const file = pdfEditInput.files[0];
    if (!file) return;
    pdfEditPreview.src = URL.createObjectURL(file);
};

if (editQuestionCountInput) {
    editQuestionCountInput.oninput = () => {
        editAnswerBox.innerHTML = "";
        const value = parseInt(editQuestionCountInput.value);
        if (isNaN(value) || value <= 0) {
            editAnswerBox.textContent = "Số lượng câu hỏi không hợp lệ";
            return;
        }
        for (let i = 1; i <= value; i++) {
            const wrapper = document.createElement("div");
            wrapper.style.marginBottom = "8px";
            wrapper.innerHTML = `
                <b style="display:block;margin-bottom:6px">Câu hỏi ${i}</b>
            `;
            const select = document.createElement("select");
            ["A", "B", "C", "D"].forEach(opt => {
                const o = document.createElement("option");
                o.value = opt;
                o.textContent = opt;
                select.appendChild(o);
            });
            wrapper.appendChild(select);
            editAnswerBox.appendChild(wrapper);
        }
    };
}

confirmEdit.onclick = async () => {
    try {
        const id = document.getElementById("editExamId").value;
        const title = document.getElementById("editTitle").value.trim();
        const subject_id = editSubjectSelect.value;
        const total_questions = parseInt(document.getElementById("editQuestionCount").value) || 0;
        const duration_minutes = parseInt(document.getElementById("editMinutes").value) || 0;
        const statusVal = document.getElementById("editStatus").value || "published";
        const selects = editAnswerBox.querySelectorAll("select");
        const answer_key = Array.from(selects).map(s => s.value).join("");
        const filePDF = pdfEditInput.files[0];

        if (!title || !subject_id || !total_questions || !duration_minutes) {
           await showToast("Vui lòng điền đầy đủ thông tin", "error");
            return;
        }

        const formData = new FormData();
        formData.append("title", title);
        formData.append("subject_id", subject_id);
        formData.append("total_questions", total_questions);
        formData.append("duration_minutes", duration_minutes);
        formData.append("status", statusVal);
        formData.append("answer_key", answer_key);
        if (filePDF) formData.append("pdf", filePDF);

        const res = await fetch(`/api/exams/${id}`, {
            method: "PUT",
            body: formData
        });
        const data = await safeJson(res);
        if (data.success) {
           await showToast("Cập nhật đề thi thành công", "success");
            editExamModal.style.display = "none";
           window.location.href = `/admin/exams`;
        } else {
            await showToast(data.message || "Cập nhật thất bại", "error");
        }
    } catch (err) {
        console.error("confirmEdit error:", err);
        await showToast("Cập nhật thất bại", "error");
    } 
    window.location.href = `/admin/exams`;
};

// ===== DELETE EXAM =====
cancelDelete.onclick = () => {
    deleteModal.style.display = "none";
};

confirmDelete.onclick = async () => {
    try {
        if (!currentDeleteId) {
            showToast("ID không hợp lệ", "error");
            return;
        }
        const res = await fetch(`/api/exams/${currentDeleteId}`, {
            method: "DELETE"
        });
        const data = await safeJson(res);
        if (data.success) {
          await  showToast("Xóa đề thi thành công", "success");
            // if last item on page removed, try to keep page within bounds
            window.location.href = `/admin/exams`;
        } else {
           await showToast(data.message || "Xóa thất bại", "error");
        }
    } catch (err) {
        console.error("confirmDelete error:", err);
       await showToast("Xóa thất bại", "error");
    } finally {
        deleteModal.style.display = "none";
        currentDeleteId = null;
    } 
    window.location.href = `/admin/exams`;
};

// ===== FILTER HANDLERS =====
applyExamFilterBtn.onclick = () => {
    keyword = examSearchInput ? examSearchInput.value.trim() : "";
    subjectId = subjectFilterSelect ? subjectFilterSelect.value : "";
    status = statusFilter ? statusFilter.value : "";
    dateFrom = dateFromInput ? dateFromInput.value : "";
    dateTo = dateToInput ? dateToInput.value : "";
    sort = sortExamSelect ? sortExamSelect.value : "newest";
    createdBy = createdByFilterSelect ? createdByFilterSelect.value : "";
    window.location.href = `/admin/exams?keyword=${keyword}&subject=${subjectId}&status=${status}&dateFrom=${dateFrom}&dateTo=${dateTo}&createdBy=${createdBy}&sort=${sort}`;
};

resetExamFilterBtn.onclick = () => {
    if (examSearchInput) examSearchInput.value = "";
    if (subjectFilterSelect) subjectFilterSelect.value = "";
    if (statusFilter) statusFilter.value = "";
    if (dateFromInput) dateFromInput.value = "";
    if (dateToInput) dateToInput.value = "";
    if (sortExamSelect) sortExamSelect.value = "newest";

    keyword = "";
    subjectId = "";
    status = "";
    dateFrom = "";
    dateTo = "";
    sort = "newest";

    window.location.href = "/admin/exams";
};


// ===== INIT =====
document.addEventListener("DOMContentLoaded", async () => {
    // preload filter subject options
    bindTableEvents();

});