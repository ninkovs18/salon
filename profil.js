const supabase = createSupaClient();

// Dohvati korisnika iz localStorage-a
const ulogovanKorisnik = JSON.parse(localStorage.getItem("ulogovanKorisnik"));

// Popuni podatke
document.getElementById("ime-vrednost").textContent = ulogovanKorisnik.name;
document.getElementById("prezime-vrednost").textContent =
  ulogovanKorisnik.surname;
document.getElementById("username-vrednost").textContent =
  ulogovanKorisnik.username;
document.getElementById("telefon-vrednost").textContent =
  ulogovanKorisnik.phoneNumber;

// Dugmad
const promeniBrojBtn = document.getElementById("promeni-broj");
const promeniSifruBtn = document.getElementById("promeni-sifru");

// Modal broj
const modal = document.getElementById("profil-modal");
const modalSadrzaj = modal.querySelector(".modal-sadrzaj");
const noviBrojInput = document.getElementById("novi-broj");
const promeniDugme = document.getElementById("potvrdi-rezervaciju");
const oktaziDugme = document.getElementById("oktazi-rezervaciju");
const errorMessage = modal.querySelector(".login-error");

// Modal sifra
const modalSifra = document.getElementById("profil-sifra-modal");
const potvrdiSifruBtn = document.getElementById("potvrdi-sifru");
const otkaziSifruBtn = document.getElementById("otkazi-sifru");
const loginError = modalSifra.querySelector(".login-error");

// Modal rezultat
const modalRezultat = document.getElementById("rezultat-modal");
const spinner = document.getElementById("spinner");
const poruka = document.getElementById("rezultat-poruka");
const dugmeZatvori = document.getElementById("zatvori-rezultat");

// Otvori modal za promenu broja
promeniBrojBtn.addEventListener("click", () => {
  errorMessage.style.display = "none";
  errorMessage.textContent = "";
  document.getElementById("novi-broj").value = "";
  modal.classList.remove("modal-skriven");
});

// Zatvori modal za promenu broja
document.getElementById("otkazi-rezervaciju").addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("profil-modal").classList.add("modal-skriven");
});

// Zatvori modal klikom van sadržaja
window.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.classList.add("modal-skriven");
  }
});

// Promena broja telefona
promeniDugme.addEventListener("click", async (e) => {
  e.preventDefault();

  const noviBroj = noviBrojInput.value.trim();

  if (
    !noviBroj ||
    !/^(\+3816|06)(([0-6]|[8-9])\d{6,7}|(77|78)\d{5,6})$/.test(noviBroj)
  ) {
    errorMessage.style.display = "block";
    errorMessage.textContent = "Unesi validan broj telefona.";
    return;
  }

  modalRezultat.classList.remove("modal-skriven");
  spinner.style.display = "block";
  poruka.textContent = "Obrađujem...";
  dugmeZatvori.style.display = "none";

  const { data, error } = await supabase
    .from("user")
    .update({ phone_number: noviBroj })
    .eq("id", ulogovanKorisnik.id);

  spinner.style.display = "none";
  dugmeZatvori.style.display = "block";

  if (error) {
    modal.classList.add("modal-skriven");
    poruka.textContent = "Greška pri promeni broja ❌";
    return;
  }

  // Ažuriraj localStorage i prikaz
  ulogovanKorisnik.telefon = noviBroj;
  localStorage.setItem("ulogovanKorisnik", JSON.stringify(ulogovanKorisnik));
  document.getElementById("telefon-vrednost").textContent = noviBroj;
  modal.classList.add("modal-skriven");
  poruka.textContent = "Uspešno ste promenili broj telefona ✅";
});

// Otvaranje modala
promeniSifruBtn.addEventListener("click", () => {
  modalSifra.classList.remove("modal-skriven");
  loginError.style.display = "none";
  loginError.textContent = "";
  document.getElementById("stara-sifra").value = "";
  document.getElementById("nova-sifra").value = "";
});

// Zatvaranje modala
otkaziSifruBtn.addEventListener("click", (e) => {
  e.preventDefault();
  modalSifra.classList.add("modal-skriven");
});

// Promena šifre
potvrdiSifruBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  const staraSifra = document.getElementById("stara-sifra").value.trim();
  const novaSifra = document.getElementById("nova-sifra").value.trim();

  if (!staraSifra || !novaSifra) {
    loginError.textContent = "Popunite oba polja.";
    loginError.style.display = "block";
    return;
  }

  const korisnik = JSON.parse(localStorage.getItem("ulogovanKorisnik"));

  const { data, error } = await supabase
    .from("user")
    .select("password_hash")
    .eq("id", korisnik.id)
    .single();

  if (error || !data) {
    loginError.textContent = "Greška pri učitavanju naloga.";
    loginError.style.display = "block";
    return;
  }

  const bcrypt = dcodeIO.bcrypt; // ako koristiš bcryptjs

  const sifraIzBaze = data.password_hash;
  const sifraTacna = await bcrypt.compare(staraSifra, sifraIzBaze);

  if (!sifraTacna) {
    loginError.textContent = "Pogrešna trenutna šifra.";
    loginError.style.display = "block";
    return;
  }

  const novaSifraHash = await bcrypt.hash(novaSifra, 10);

  modalRezultat.classList.remove("modal-skriven");
  spinner.style.display = "block";
  poruka.textContent = "Obrađujem...";
  dugmeZatvori.style.display = "none";

  const { error: updateError } = await supabase
    .from("user")
    .update({ password_hash: novaSifraHash })
    .eq("id", korisnik.id);

  spinner.style.display = "none";
  dugmeZatvori.style.display = "block";

  if (updateError) {
    modalSifra.classList.add("modal-skriven");
    poruka.textContent = "Greška pri promeni šifre ❌";
    return;
  }

  modalSifra.classList.add("modal-skriven");
  poruka.textContent = "Uspešno promenjana šifra ✅";
});

// Zatvori rezultat modal
dugmeZatvori.addEventListener("click", () => {
  document.getElementById("rezultat-modal").classList.add("modal-skriven");
});
