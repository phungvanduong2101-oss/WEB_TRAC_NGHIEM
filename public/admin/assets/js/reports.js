// /admin/assets/js/reports.js

// ===== DOM =====
const dataTable = document.querySelector('tbody');

const reportSearch = document.getElementById('reportSearch');
const reportStatusFilter = document.getElementById('reportStatusFilter');
const reportDateFrom = document.getElementById('reportDateFrom');
const reportDateTo = document.getElementById('reportDateTo');
const sortReport = document.getElementById('sortReport');
const applyReportFilter = document.getElementById('applyReportFilter');
const resetReportFilter = document.getElementById('resetReportFilter');
const quickSearchBtn = document.querySelector('.btn-search');

// Detail modal elems
const detailModal = document.getElementById('detailModal');
const detailContent = document.getElementById('detailContent');
const detailStatus = document.getElementById('detailStatus');
const detailCreated = document.getElementById('detailCreated');
const detailReportId = document.getElementById('detailReportId');
const detailUserId = document.getElementById('detailUserId');
const detailExamId = document.getElementById('detailExamId');
const markResolvedBtn = document.getElementById('markResolved');
const closeDetailBtn = document.getElementById('closeDetail');

// Delete modal elems
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

// ===== State =====
let currentPage = 1;
let totalPages = 1;
let currentReportId = null;
let deleteId = null;

// Filter state
let keyword = '';
let status = '';
let dateFrom = '';
let dateTo = '';
let sort = 'newest';

// ===== Helpers =====
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bg = type === 'success' ? '#22c55e' : '#ef4444';
    toast.textContent = message;
    toast.style = `
        position:fixed;
        top:20px;
        right:20px;
        background:${bg};
        color:white;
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

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

async function safeJson(res) {
    try {
        return await res.json();
    } catch (err) {
        return { success: false, message: 'Invalid JSON response' };
    }
}


// ===== Events =====
function initEvents() {
    // delegate events
    dataTable.querySelectorAll('button[data-action="view"]').forEach(btn => {
        btn.onclick = () => viewReport(btn.dataset.id);
    });
    dataTable.querySelectorAll('button[data-action="delete"]').forEach(btn => {
        btn.onclick = () => openDeleteModal(btn.dataset.id);
    });
}


// ===== Detail / Update =====
async function viewReport(id) {
    try {
        const res = await fetch(`/api/reports/${encodeURIComponent(id)}`);
        const data = await safeJson(res);
        if (!data.success) {
            showToast(data.message || 'Không thể tải chi tiết', 'error');
            return;
        }
        const report = data.report || data.data || {};

        currentReportId = report.id;

        detailReportId.textContent = `Mã báo cáo: ${report.id ?? ''}`;
        detailUserId.textContent = `ID người dùng: ${report.user_id ?? (report.User?.id ?? '')}`;
        detailExamId.textContent = `ID đề thi: ${report.exam_id ?? (report.Exam?.id ?? '')}`;
        detailContent.value = report.content ?? '';
        detailStatus.textContent = report.status ?? '';
        detailCreated.textContent = report.created_at ? new Date(report.created_at).toLocaleString('vi-VN') : '';

        detailModal.style.display = 'flex';
    } catch (err) {
        console.error('viewReport error', err);
        showToast('Không thể tải chi tiết', 'error');
    }
}

closeDetailBtn.addEventListener('click', () => {
    detailModal.style.display = 'none';
    currentReportId = null;
});

markResolvedBtn.addEventListener('click', async () => {
    if (!currentReportId) return;
    try {
        const res = await fetch(`/api/reports/${encodeURIComponent(currentReportId)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'resolved' })
        });
        const data = await safeJson(res);
        if (!data.success) {
            showToast(data.message || 'Cập nhật thất bại', 'error');
            return;
        }
        showToast('Cập nhật thành công', 'success');
        detailModal.style.display = 'none';
        window.location.href = `/admin/reports?keyword=${keyword}&status=${status}&dateFrom=${dateFrom}&dateTo=${dateTo}&sort=${sort}`;
    } catch (err) {
        console.error('markResolved error', err);
        showToast('Cập nhật thất bại', 'error');
    } finally {
        currentReportId = null;
    }
});

// ===== Delete =====
function openDeleteModal(id) {
    deleteId = id;
    if (deleteModal) deleteModal.style.display = 'flex';
}

if (cancelDeleteBtn) {
    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.style.display = 'none';
        deleteId = null;
    });
}

if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', async () => {
        if (!deleteId) return;
        try {
            const res = await fetch(`/api/reports/${encodeURIComponent(deleteId)}`, { method: 'DELETE' });
            const data = await safeJson(res);
            if (!data.success) {
                showToast(data.message || 'Xóa thất bại', 'error');
                return;
            }
            showToast('Xóa thành công', 'success');
            deleteModal.style.display = 'none';
            window.location.href = `/admin/reports?keyword=${keyword}&status=${status}&dateFrom=${dateFrom}&dateTo=${dateTo}&sort=${sort}`;
        } catch (err) {
            console.error('confirmDelete error', err);
            showToast('Xóa thất bại', 'error');
        } finally {
            deleteId = null;
        }
    });
}

// ===== Filters handlers =====
if (applyReportFilter) {
    applyReportFilter.addEventListener('click', () => {
        keyword = reportSearch ? reportSearch.value.trim() : '';
        status = reportStatusFilter ? reportStatusFilter.value : '';
        dateFrom = reportDateFrom ? reportDateFrom.value : '';
        dateTo = reportDateTo ? reportDateTo.value : '';
        sort = sortReport ? sortReport.value : 'newest';
        currentPage = 1;
        window.location.href = `/admin/reports?keyword=${keyword}&status=${status}&dateFrom=${dateFrom}&dateTo=${dateTo}&sort=${sort}`;
    });
}

if (resetReportFilter) {
    resetReportFilter.addEventListener('click', () => {
        if (reportSearch) reportSearch.value = '';
        if (reportStatusFilter) reportStatusFilter.value = '';
        if (reportDateFrom) reportDateFrom.value = '';
        if (reportDateTo) reportDateTo.value = '';
        if (sortReport) sortReport.value = 'newest';
        keyword = '';
        status = '';
        dateFrom = '';
        dateTo = '';
        sort = 'newest';
        currentPage = 1;
        window.location.href = '/admin/reports';
    });
}


// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    initEvents();
});