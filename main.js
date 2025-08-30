const menuBtn = document.querySelector(".menu-btn");
const navigacija = document.getElementById("navigacija");

menuBtn.addEventListener("click", () => {
  navigacija.style.display =
    navigacija.style.display === "block" ? "none" : "block";
});

const isLogined = localStorage.getItem("ulogovanKorisnik");

const logoutNavItem = document.getElementById("logout-nav-item");
const logoutBtn = document.getElementById("logout-btn");

if (isLogined) {
  logoutNavItem.style.display = "block";

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("ulogovanKorisnik");
    window.location.href = "login.html";
  });
}
