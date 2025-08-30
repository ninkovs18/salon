const supabase = createSupaClient();

const ulogovanKorisnik = localStorage.getItem("ulogovanKorisnik");
if (ulogovanKorisnik) {
  // Korisnik je već ulogovan, preusmeri ga
  window.location.href = "rezervacija.html";
}

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const errorMessage = document.getElementById("login-error");

  const { data, error } = await supabase
    .from("user")
    .select("*")
    .eq("username", username)
    .single();

  if (error || !data) {
    errorMessage.style.display = "block";
    errorMessage.textContent = "Korisnik ne postoji.";
    return;
  }

  const bcrypt = dcodeIO.bcrypt; // ako koristiš bcryptjs

  const isMatch = await bcrypt.compare(password, data.password_hash);

  if (!isMatch) {
    errorMessage.style.display = "block";
    errorMessage.textContent = "Pogrešna lozinka.";
    return;
  }

  // Čuvamo korisnika u localStorage
  localStorage.setItem(
    "ulogovanKorisnik",
    JSON.stringify({
      id: data.id,
      name: data.name,
      surname: data.surname,
      username: data.username,
      phoneNumber: data.phone_number,
      isAdmin: data.is_admin,
      loginTime: Date.now(),
    })
  );

  // Preusmeravanje na rezervaciju
  window.location.href = "rezervacija.html";
});
