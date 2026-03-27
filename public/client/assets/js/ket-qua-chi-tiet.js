// ===== KẾT QUẢ CHI TIẾT - DETAILED RESULTS =====

const questionlist = document.getElementById('questionList');
const qbox = document.querySelector('.question-box');
const pdfContainer = document.querySelector('.pdf-container');
const pdfBox = document.querySelector('.pdf-box');
const backBtn = document.querySelector('.btn-back');
const retryBtn = document.querySelector('.btn-retry');
const reportBtn = document.querySelector('.btn-report');
const reportModal = document.getElementById('reportModal');
const closeReportBtn = document.getElementById('closeReport');
const submitReportBtn = document.querySelector('.btn-send');

function renderAnswerTable() {  
   qbox.style.display = 'block';
   questionlist.style.display='block'; 
   questionlist.style.height = '500px'
}
/**
 * Tải và hiển thị PDF
 */
let pdfDoc = null;
let currentScale = 2.3;
function loadPdf() {
  if (!pdfContainer) return;
  const url = pdfContainer.dataset.pdf;
  if (url && window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    pdfjsLib.getDocument(url).promise
      .then(pdf => {
        pdfDoc = pdf;
        pdfBox.style.display = 'block';
        renderPdf();
      })
      .catch(() => {
        pdfBox.style.display = 'block';
        pdfContainer.innerHTML =
          `<embed src="${url}" type="application/pdf" width="100%" height="600px" />`;
      });
  } else if (url) {
    pdfBox.style.display = 'block';
    pdfContainer.innerHTML =
      `<embed src="${url}" type="application/pdf" width="100%" height="600px" />`;
  }
}
function renderPdf() {
  pdfContainer.innerHTML = '';
  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    pdfDoc.getPage(pageNum).then(page => {
      const viewport = page.getViewport({ scale: currentScale });
      const outputScale = window.devicePixelRatio || 1;
      // tạo wrapper cho từng trang
      const pageDiv = document.createElement("div");
      pageDiv.className = "pdf-page";
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";
      pageDiv.appendChild(canvas);
      pdfContainer.appendChild(pageDiv);
      const transform =
        outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;
      page.render({
        canvasContext: context,
        transform,
        viewport
      });
    });
  }
}

function initializeEventListeners() {
  // Report modal
  if (reportBtn) {
    reportBtn.style.width = '20px';
    reportBtn.addEventListener('click', () => {
      if (reportModal) reportModal.classList.add('show');
    });
  }
  if (closeReportBtn) {
    closeReportBtn.addEventListener('click', () => {
      if (reportModal) reportModal.classList.remove('show');
    });
  }  
  if (submitReportBtn) {
    submitReportBtn.addEventListener('click', () => {
      const reason = document.getElementById('reason').value.trim(); 
      if (!reason) {
        alert('Please enter a reason for reporting.');
        return;
      } 
      const params = new URLSearchParams(window.location.search);
      const attemptId = params.get("exam_attemp_id");
      fetch('/api/reports', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          exam_attempt_id: attemptId,
          content : reason
        }) 
      })
        .then(res => res.json())
        .then(data => { 
          if (data.success) {
            alert('Report submitted successfully!');
            if (reportModal) reportModal.classList.remove('show');
          } else { 
            throw new Error(data.message || 'Error submitting report');
          } 
        })
        .catch(err => {
          console.error(err);
          alert('Error submitting report: ' + err.message);
        }); 
    });
  }
/* ===== ZOOM WHEEL ===== */
  pdfContainer?.addEventListener("wheel", (e) => {
    if (!pdfDoc) return;
    if(!e.altKey) return;
    e.preventDefault();

    if (e.deltaY < 0) {
      currentScale += 0.2;
    } else if (currentScale > 0.6) {
      currentScale -= 0.2;
    }
    renderPdf();
}); 

}
// ===== 8. INITIALIZE ON PAGE LOAD =====
document.addEventListener('DOMContentLoaded', () => {
  loadPdf();
  renderAnswerTable();  
  initializeEventListeners();
  document.querySelector(".btn-report").style.width='20px'; 
  document.querySelector("body").style.backgroundColor='white';
}); 


