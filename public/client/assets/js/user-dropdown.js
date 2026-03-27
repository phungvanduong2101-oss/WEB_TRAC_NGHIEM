// Lấy tất cả user-name
const userButtons = document.querySelectorAll(".user-name");

document.addEventListener("click", function (e) {
  let clickedButton = e.target.closest(".user-name");

  // Nếu click vào nút user-name
  if (clickedButton) {
    const dropdown = clickedButton
      .parentElement
      .querySelector(".dropdown-menu");

    const isOpen = clickedButton.getAttribute("aria-expanded") === "true";

    // Đóng tất cả dropdown trước
    userButtons.forEach(btn => {
      btn.setAttribute("aria-expanded", "false");
      btn.parentElement
        .querySelector(".dropdown-menu")
        .style.display = "none";
    });

    // Nếu trước đó chưa mở thì mở nó
    if (!isOpen) {
      dropdown.style.display = "block";
      clickedButton.setAttribute("aria-expanded", "true");
    }

  } else {
    // Nếu click ngoài → đóng hết
    userButtons.forEach(btn => {
      btn.setAttribute("aria-expanded", "false");
      btn.parentElement
        .querySelector(".dropdown-menu")
        .style.display = "none";
    });
  }
});