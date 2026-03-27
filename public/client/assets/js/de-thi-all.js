const inputSearch = document.getElementById("input-search");
const btnSearch = document.getElementById("btn-search"); 

btnSearch.addEventListener("click", () => {
  const keyword = inputSearch.value.trim();

  if (keyword) {
    window.location.href = `/all?page=1&keyword=${encodeURIComponent(keyword)}`;
  } else {
    window.location.href = `/all?page=1`;
  }
});