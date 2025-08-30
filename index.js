const rezervisiBtn = document.getElementById("rezervisi-id");

if (rezervisiBtn) {
  rezervisiBtn.addEventListener("click", () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      window.location.href = "rezervacija.html";
    } else {
      window.location.href = "login.html";
    }
  });
}
