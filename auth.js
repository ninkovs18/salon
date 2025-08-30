// auth.js
(function () {
  const dozvoljeneStraniceBezLogina = ["index.html", "login.html"];

  // Izvuci trenutni naziv stranice iz URL-a
  const trenutnaStranica = window.location.pathname.split("/").pop();

  const user = localStorage.getItem("ulogovanKorisnik");

  if (!user && !dozvoljeneStraniceBezLogina.includes(trenutnaStranica)) {
    // Ako nije ulogovan, a pokušava da pristupi zaštićenoj stranici
    window.location.href = "login.html";
  } else {
    const korisnik = JSON.parse(user);
    const maksimalnoTrajanje = 60 * 60 * 1000; // 1 sat u milisekundama

    if (Date.now() - korisnik.loginTime > maksimalnoTrajanje) {
      localStorage.removeItem("ulogovanKorisnik");
      alert("Sesija je istekla. Prijavite se ponovo.");
      window.location.href = "login.html";
    }
  }
})();
