const dataTable = document.querySelector("#historyBody"); 

let currentPage = 1; 
let totalPages = 1; 

async function renderProfile(page = 1) {     
    try { 
        currentPage = page;
        const response = await fetch(`/api/myExamAttempt?page=${page}`); 
        if (!response.ok) { 
            throw new Error(`HTTP Error: ${response.status}`);
        } 
        const data = await response.json(); 
        
        if (!data.success) {
            throw new Error(data.message || 'API returned error');
        }
        
        const attempts = data.data || []; 
        totalPages = data.totalPages || 1; 
        dataTable.innerHTML = ""; 
        
        if (attempts.length === 0) {
            dataTable.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:20px;">Chưa có bài làm nào</td></tr>';
            return;
        }
        
        attempts.forEach((attempt) => { 
            const row = document.createElement("tr"); 
            const examTitle = attempt.Exam?.title || 'N/A';
            const submittedAt = new Date(attempt.submitted_at).toLocaleString('vi-VN');
            
            row.innerHTML = `
                <td>${examTitle}</td>
                <td>${attempt.score}</td>
                <td>${submittedAt}</td>
                <td><a href="/ket-qua-chi-tiet?exam_attemp_id=${attempt.id}" class="btn-chi-tiet">Xem chi tiết</a></td>
            `; 
            dataTable.appendChild(row); 
        });          
        renderPagination(currentPage, totalPages); 
    } catch (error) { 
        console.error("Error fetching exam attempts:", error); 
        dataTable.innerHTML = `<tr><td colspan="4" style="text-align:center;color:red;padding:20px;">Lỗi tải dữ liệu: ${error.message}</td></tr>`;
    }
} 

function renderPagination(currentPage, totalPages) {
  const container = document.querySelector(".pagination");
  container.innerHTML = ""; 
  if (totalPages <= 1) return;
  if (currentPage > 1) {
    container.innerHTML += `
      <button onclick="renderProfile(${currentPage - 1})">Trước</button>
    `;
  }
  container.innerHTML += `<span>${currentPage}/${totalPages}</span>`;
  if (currentPage < totalPages) {
    container.innerHTML += `
      <button onclick="renderProfile(${currentPage + 1})">Sau</button>
    `;
  }
} 

document.addEventListener("DOMContentLoaded", () => {
  renderProfile(currentPage); 
});