const supabase = createSupaClient();

const ulogovanKorisnik = JSON.parse(localStorage.getItem("ulogovanKorisnik"));

const listaTermina = document.getElementById("lista-termina");
const popup = document.getElementById("otkazi-modal");
const potvrdiBtn = document.getElementById("potvrdi-otkazivanje");
const otkaziBtn = document.getElementById("otkazi-otkazivanje");

// Modal rezultat
const modalRezultat = document.getElementById("rezultat-modal");
const spinner = document.getElementById("spinner");
const poruka = document.getElementById("rezultat-poruka");
const dugmeZatvori = document.getElementById("zatvori-rezultat");

const daniUNedelji = [
  "Nedelja",
  "Ponedeljak",
  "Utorak",
  "Sreda",
  "Četvrtak",
  "Petak",
  "Subota",
];

async function ucitajTermine() {
  const { data: zakazaniTermini, error } = await supabase
    .from("reservation")
    .select("id, date, time")
    .eq("user_id", ulogovanKorisnik.id)
    .order("date", { ascending: true });

  if (error) {
    alert("Greška prilikom učitavanja termina.");
    console.error(error);
    return;
  }

  listaTermina.innerHTML = "";

  zakazaniTermini.forEach((termin) => {
    const time = String(termin.time).slice(0, 5);
    const datumObj = new Date(termin.date);
    const danUNedelji = daniUNedelji[datumObj.getDay()];
    const datumFormatiran = datumObj.toLocaleDateString("sr-RS");

    const kartica = document.createElement("div");
    kartica.className = "termin-kartica";

    kartica.innerHTML = `
      <div class="termin-datum">${datumFormatiran}</div>
      <div>
        <span class="termin-dan">${danUNedelji}</span>
        <span class="termin-vreme">${time}h</span>
        <div>
          <button class="otkazi-dugme" data-id="${termin.id}">Otkaži</button>
        </div>
      </div>
    `;

    listaTermina.appendChild(kartica);

    kartica.querySelector(".otkazi-dugme").addEventListener("click", (e) => {
      izabraniTerminId = e.target.dataset.id;
      potvrdiBtn.addEventListener("click", async () => {
        modalRezultat.classList.remove("modal-skriven");
        spinner.style.display = "block";
        poruka.textContent = "Obrađujem...";
        dugmeZatvori.style.display = "none";

        const { error } = await supabase
          .from("reservation")
          .delete()
          .eq("id", izabraniTerminId);

        spinner.style.display = "none";
        dugmeZatvori.style.display = "block";

        if (error) {
          popup.classList.add("modal-skriven");
          poruka.textContent = "Greška prilikom otkazivanja termina ❌";
        } else {
          popup.classList.add("modal-skriven");
          poruka.textContent = "Uspešno ste otkazali termin ✅";
          await ucitajTermine();
        }
      });

      popup.classList.remove("modal-skriven");
    });
  });
}

otkaziBtn.addEventListener("click", () => {
  popup.classList.add("modal-skriven");
});

ucitajTermine();

// Zatvori rezultat modal
dugmeZatvori.addEventListener("click", () => {
  document.getElementById("rezultat-modal").classList.add("modal-skriven");
});
