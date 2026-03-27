// /admin/assets/js/examAttempts.js

const dataTable = document.querySelector('tbody');
const paginationContainer = document.querySelector('.pagination');

// Filter controls (IDs must match HTML)
const attemptSearchInput = document.getElementById('attemptSearch');
const userFilterSelect = document.getElementById('userFilter');
const examFilterSelect = document.getElementById('examFilter');
const scoreMinInput = document.getElementById('scoreMin');
const scoreMaxInput = document.getElementById('scoreMax');
const attemptDateFromInput = document.getElementById('attemptDateFrom');
const attemptDateToInput = document.getElementById('attemptDateTo');
const sortAttemptSelect = document.getElementById('sortAttempt');
const applyAttemptFilterBtn = document.getElementById('applyAttemptFilter');
const resetAttemptFilterBtn = document.getElementById('resetAttemptFilter');

// state
let currentPage = 1;
let totalPages = 1;

let keyword = '';
let userId = '';
let examId = '';
let scoreMin = '';
let scoreMax = '';
let dateFrom = '';
let dateTo = '';
let sort = 'newest';

// ---------- Helpers ----------
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bg = type === 'success' ? '#22c55e' : '#ef4444';
    toast.textContent = message;
    toast.style = `
        position:fixed;
        top:20px;
        right:20px;
        background:${bg};
        color:#fff;
        padding:12px 18px;
        border-radius:6px;
        font-size:14px;
        z-index:9999;
        opacity:0;
        transition:opacity 0.25s;
    `;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.style.opacity = '1');
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

async function safeJson(res) {
    try {
        return await res.json();
    } catch (err) {
        return { success: false, message: 'Invalid JSON response' };
    }
}




// simple HTML-escape to avoid injected markup from server
function escapeHtml(str) {
    if (!str && str !== 0) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ---------- Load dropdown data ----------
async function loadUsersForFilter() {
    if (!userFilterSelect) return;
    userFilterSelect.innerHTML = `<option value="">-- Tất cả --</option>`;
    try {
        const res = await fetch('/api/users?page=1');
        const data = await safeJson(res);
        if (!data.success) return;
        const users = data.users || data.data || [];
        users.forEach(u => {
            const opt = document.createElement('option');
            opt.value = u.id;
            opt.textContent = u.display_name || u.email || `#${u.id}`;
            userFilterSelect.appendChild(opt);
        });
    } catch (err) {
        console.error('loadUsersForFilter', err);
    }
}

async function loadExamsForFilter() {
    if (!examFilterSelect) return;
    examFilterSelect.innerHTML = `<option value="">-- Tất cả --</option>`;
    try {
        const res = await fetch('/api/exams?page=1');
        const data = await safeJson(res);
        if (!data.success) return;
        const exams = data.exams || data.data || [];
        exams.forEach(e => {
            const opt = document.createElement('option');
            opt.value = e.id;
            opt.textContent = e.title || `#${e.id}`;
            examFilterSelect.appendChild(opt);
        });
    } catch (err) {
        console.error('loadExamsForFilter', err);
    }
}

// ---------- Filter handlers ----------
if (applyAttemptFilterBtn) {
    applyAttemptFilterBtn.onclick = () => {
        keyword = attemptSearchInput ? attemptSearchInput.value.trim() : '';
        userId = userFilterSelect ? userFilterSelect.value : '';
        examId = examFilterSelect ? examFilterSelect.value : '';
        scoreMin = scoreMinInput ? scoreMinInput.value : '';
        scoreMax = scoreMaxInput ? scoreMaxInput.value : '';
        dateFrom = attemptDateFromInput ? attemptDateFromInput.value : '';
        dateTo = attemptDateToInput ? attemptDateToInput.value : '';
        sort = sortAttemptSelect ? sortAttemptSelect.value : 'newest';
        window.location.href = `/admin/submissions?keyword=${keyword}&userId=${userId}&examId=${examId}&scoreMin=${scoreMin}&scoreMax=${scoreMax}&dateFrom=${dateFrom}&dateTo=${dateTo}&sort=${sort}`;
    };
}

if (resetAttemptFilterBtn) {
    resetAttemptFilterBtn.onclick = () => {
        if (attemptSearchInput) attemptSearchInput.value = '';
        if (userFilterSelect) userFilterSelect.value = '';
        if (examFilterSelect) examFilterSelect.value = '';
        if (scoreMinInput) scoreMinInput.value = '';
        if (scoreMaxInput) scoreMaxInput.value = '';
        if (attemptDateFromInput) attemptDateFromInput.value = '';
        if (attemptDateToInput) attemptDateToInput.value = '';
        if (sortAttemptSelect) sortAttemptSelect.value = 'newest';

        keyword = '';
        userId = '';
        examId = '';
        scoreMin = '';
        scoreMax = '';
        dateFrom = '';
        dateTo = '';
        sort = 'newest'; 
        window.location.href = '/admin/submissions';

    };
}


// ---------- Init ----------
document.addEventListener('DOMContentLoaded', async () => {
    await loadUsersForFilter();
    await loadExamsForFilter();
});