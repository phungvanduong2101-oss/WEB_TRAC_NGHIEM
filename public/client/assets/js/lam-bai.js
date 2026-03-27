
// ===== 1.(Truy xuất các phần tử DOM) =====
// Question display
const questionList = document.getElementById("questionList");
const questionBox = document.querySelector(".question-box");
// Timer
const timeEl = document.getElementById("time");
// Start and Submit buttons
const startBtn = document.getElementById("startBtn");
const submitBtn = document.querySelector(".btn-submit");
// Submit confirmation modal
const submitModal = document.getElementById("submitModal");
const confirmSubmit = document.getElementById("confirmSubmit");
const cancelSubmit = document.getElementById("cancelSubmit");
// Answer input
const answerRadios = document.getElementsByName("answer");
// Form and hidden fields
const form = document.getElementById("examForm");
const hiddenAnswers = document.getElementById("hiddenAnswers");
// 
const container = document.querySelector(".pdf-container");
const box = document.querySelector(".pdf-box"); 
// ===== 2. (Biến trạng thái) =====
let time = Number(document.querySelector(".info-lam-bai").dataset.duration) * 60; // Thời gian tính bằng giây
let timer = null;
let currentQuestion = 1;       // Câu hỏi hiện tại đang xem
const answers = {};             // Lưu trữ đáp án của người dùng 
const totalQuestion = questionList.dataset.total;

function syncRadios() {
  const stored = answers[currentQuestion] || "";
  Array.from(answerRadios).forEach(r => r.checked = r.value === stored);
}
// ===== 4. QUESTION NAVIGATION (Chuyển câu hỏi) =====
/**
 * Xử lý khi click vào một câu hỏi
 */
function ChuyenCau() {
  document.querySelectorAll(".question-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      // Bỏ trạng thái active của câu cũ
      document
        .querySelector(".question-list .active")
        .classList.remove("active");
      // Đánh dấu câu mới là active
      btn.classList.add("active");
      // Cập nhật câu hỏi hiện tại và hiển thị đáp án cũ
      currentQuestion = Number(btn.dataset.index);
      syncRadios();
    });
  }); 
}
// ===== NHẬP ĐÁP ÁN ===== (chọn radio)
if (answerRadios) {
  Array.from(answerRadios).forEach(radio => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        const value = radio.value.toUpperCase();
        const btn = document.querySelector(`.question-btn[data-index="${currentQuestion}"]`); 
        if (value === "") {
          delete answers[currentQuestion];
          btn.classList.remove("done");
        } else {
          answers[currentQuestion] = value;
          btn.classList.add("done"); 
          btn.innerHTML = btn.dataset.index +":"+value;
        }
      }
    });
  });
}
// ===== 6.(Chức năng dừng thời gian) =====
/**
 * Bắt đầu bộ đếm thời gian ngược
 */
function startTimer() {
  if (timer) return;
  timer = setInterval(() => {
    if (time <= 0) {
      clearInterval(timer);
      alert("Hết giờ! Hệ thống sẽ tự nộp bài.");
      submitExam();
      return;
    }
    time--;
    const min = String(Math.floor(time / 60)).padStart(2, "0");
    const sec = String(time % 60).padStart(2, "0");
    timeEl.innerText = `${min}:${sec}`;
  }, 1000);
}
// ===== 7. (Hiển thị PDF đề thi) =====
/**
 * Vẽ PDF khi bắt đầu làm bài 
 */
let pdfDoc = null;
let currentScale = 2.3;
function loadPdf() {
  if (!container) return;
  const url =container.dataset.pdf;
  if (url && window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    pdfjsLib.getDocument(url).promise
      .then(pdf => {
        pdfDoc = pdf;
        box.style.display = 'block';
        renderPdf();
      })
      .catch(() => {
        box.style.display = 'block';
        pdfContainer.innerHTML =
          `<embed src="${url}" type="application/pdf" width="100%" height="600px" />`;
      });
  } else if (url) {
    box.style.display = 'block';
    container.innerHTML =
      `<embed src="${url}" type="application/pdf" width="100%" height="600px" />`;
  }
}
function renderPdf() {
  container.innerHTML = '';

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    pdfDoc.getPage(pageNum).then(page => {

      const viewport = page.getViewport({ scale: currentScale });
      const outputScale = window.devicePixelRatio || 1;

      const pageDiv = document.createElement("div");
      pageDiv.className = "pdf-page";

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = Math.floor(viewport.width) + 'px';
      canvas.style.height = Math.floor(viewport.height) + 'px';

      pageDiv.appendChild(canvas);
      container.appendChild(pageDiv);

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

// ===== 8. EXAM SUBMISSION (Nộp bài) =====
/**
 * Gửi bài thi
 */  

function submitExam() {
  let result = "";
  for (let i = 1; i <= totalQuestion; i++) {
    result += answers[i] || "*";
  }
   fetch("/api/examAttempt", {
    method: "POST",
    headers: { "Content-Type": "application/json" }, 
    body: JSON.stringify({
      examId: Number(questionList.dataset.examId) || 11,
      useranswers: result
    })
  })
    .then(res => res.json())   
    .then(data => {
      if (data.success) {
        alert("Nộp bài thành công!");
        window.location.href = `/ket-qua?exam_attemp_id=${data.examAttemptId}`;
      } else {
        alert("Nộp bài thất bại: " + (data.message || "Lỗi không xác định"));
      } 
    })
    .catch(err => {
      console.error(err);
      alert("Lỗi khi nộp bài: " + err.message);
    });
} 

// ===== 9. EVENT LISTENERS (Bộ lắng nghe sự kiện) =====
/* Khởi tạo tất cả event listeners*/
function initializeEventListeners() {
  // Start exam
  startBtn.addEventListener("click", () => {
    questionBox.style.display = "block"; 
    startTimer();
    startBtn.style.display = "none";
    ChuyenCau();
  });
  // Submit modal
  submitBtn.addEventListener("click", () => {
    submitModal.style.display = "flex";
  });

  cancelSubmit.addEventListener("click", () => {
    submitModal.style.display = "none";
  });

  // Confirm submit
  confirmSubmit.addEventListener("click", () => {
    submitExam(); 
  }); 

  
/* ===== ZOOM WHEEL ===== */
  container?.addEventListener("wheel", (e) => {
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


// ===== 10. INITIALIZE ON PAGE LOAD =====
document.addEventListener('DOMContentLoaded', () => {
  initializeEventListeners();  
  loadPdf();  
  document.querySelector("body").style.backgroundColor='white';
});