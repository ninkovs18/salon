const supabase = createSupaClient();

function generisiTermine() {
  const termini = [];
  const start = 10 * 60; // 10:00 u minutima
  const end = 19 * 60; // 19:00 u minutima

  for (let min = start; min < end; min += 30) {
    const sat = String(Math.floor(min / 60)).padStart(2, "0");
    const minut = String(min % 60).padStart(2, "0");
    termini.push(`${sat}:${minut}`);
  }

  return termini;
}

function formatDateLocal(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // meseci od 0 do 11
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function dohvatiZauzeteTermine(datum) {
  const formatiraniDatum = formatDateLocal(datum);
  const { data, error } = await supabase
    .from("reservation")
    .select("time, time_duration")
    .eq("date", formatiraniDatum);

  if (error) {
    console.error("Greška pri dohvatanju termina:", error);
    return [];
  }
  return data;
}

function filtrirajSlobodneTermine(sviTermini, zauzeti, izabraniDatum) {
  const zauzetiSet = new Set();

  zauzeti.forEach(({ time, time_duration }) => {
    const [sat, min] = time.split(":").map(Number);
    const startMin = sat * 60 + min;
    const brojSlotova = time_duration / 30;

    for (let i = 0; i < brojSlotova; i++) {
      const blokMin = startMin + i * 30;
      const blokSat = String(Math.floor(blokMin / 60)).padStart(2, "0");
      const blokMinut = String(blokMin % 60).padStart(2, "0");
      zauzetiSet.add(`${blokSat}:${blokMinut}`);
    }
  });

  const sada = new Date();
  const danasStr = formatDateLocal(sada);

  return sviTermini.filter((t) => {
    // Ako je termin zauzet, preskoči
    if (zauzetiSet.has(t)) return false;

    // Ako je za današnji dan, proveri da li je termin u budućnosti
    if (formatDateLocal(izabraniDatum) === danasStr) {
      const [sat, min] = t.split(":").map(Number);
      const vremeUMinutima = sat * 60 + min;
      const trenutnoUMinutima = sada.getHours() * 60 + sada.getMinutes();
      return vremeUMinutima > trenutnoUMinutima;
    }

    // Za sve ostale datume vrati true
    return true;
  });
}

let izabraniDatum = null;
let izabranoVreme = null;
let izabranaUsluga = null;
let izabranaCena = null;
let izabranaUslugaId = null;

const kalendar = document.getElementById("kalendar-dani");
const mesecGodinaEl = document.getElementById("mesec-godina");
const btnPrev = document.getElementById("mesec-prev");
const btnNext = document.getElementById("mesec-next");

const daniUNedelji = [
  "Nedelja",
  "Ponedeljak",
  "Utorak",
  "Sreda",
  "Četvrtak",
  "Petak",
  "Subota",
];

let danas = new Date();
danas.setHours(0, 0, 0, 0);
let prikazaniMesec = danas.getMonth();
let prikazanaGodina = danas.getFullYear();

const containerTermini = document.querySelector(".termini-container");
const naslovTermini = document.querySelector(".termini-container h2");
const terminiEl = document.getElementById("termini");
const naslovUsluge = document.querySelector(".usluge-container h2");
const uslugeEl = document.getElementById("usluge");

const formatDatumBtn = (date) =>
  date.toLocaleDateString("sr-RS", {
    day: "2-digit",
    month: "short",
    weekday: "short",
  });

function generisiKalendar() {
  kalendar.innerHTML = "";

  const maxDatum = new Date();
  maxDatum.setDate(danas.getDate() + 14);

  const prviDanUMesecu = new Date(prikazanaGodina, prikazaniMesec, 1);
  const poslednjiDanUMesecu = new Date(prikazanaGodina, prikazaniMesec + 1, 0);
  const brojDanaUMesecu = poslednjiDanUMesecu.getDate();

  const startIndex = prviDanUMesecu.getDay() || 7; // Ponedeljak kao 1, nedelja kao 7

  const imenaMeseci = [
    "Januar",
    "Februar",
    "Mart",
    "April",
    "Maj",
    "Jun",
    "Jul",
    "Avgust",
    "Septembar",
    "Oktobar",
    "Novembar",
    "Decembar",
  ];

  mesecGodinaEl.textContent = `${imenaMeseci[prikazaniMesec]} ${prikazanaGodina}`;

  // Dodaj prazne ćelije pre prvog dana meseca (da kalendar počne od ponedeljka)
  for (let i = 1; i < startIndex; i++) {
    const praznoPolje = document.createElement("div");
    kalendar.appendChild(praznoPolje);
  }

  for (let dan = 1; dan <= brojDanaUMesecu; dan++) {
    const datum = new Date(prikazanaGodina, prikazaniMesec, dan);
    const btn = document.createElement("button");
    btn.textContent = dan;

    // Omogući klik samo ako je datum između danas i maxDatum (14 dana od danas)
    if (datum >= danas && datum <= maxDatum) {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#kalendar-dani button").forEach((b) => {
          b.classList.remove("selektovan");
        });

        btn.classList.add("selektovan");

        prikaziTermine(datum);

        document
          .getElementById("termin")
          .scrollIntoView({ behavior: "smooth", block: "start" });
      });
      btn.disabled = false;
    } else {
      btn.disabled = true;
    }

    kalendar.appendChild(btn);
  }
}

btnPrev.addEventListener("click", () => {
  // Idi na prethodni mesec
  if (prikazaniMesec === 0) {
    prikazaniMesec = 11;
    prikazanaGodina--;
  } else {
    prikazaniMesec--;
  }
  generisiKalendar();
  ocistiTermineIUsluge();
});

btnNext.addEventListener("click", () => {
  // Idi na sledeći mesec
  if (prikazaniMesec === 11) {
    prikazaniMesec = 0;
    prikazanaGodina++;
  } else {
    prikazaniMesec++;
  }
  generisiKalendar();
  ocistiTermineIUsluge();
});

function ocistiTermineIUsluge() {
  terminiEl.innerHTML = "";
  uslugeEl.innerHTML = "";
  containerTermini.style.display = "none";
  naslovTermini.style.display = "none";
  naslovUsluge.style.display = "none";
}

const prikaziTermine = async (datum) => {
  containerTermini.style.display = "block";
  naslovTermini.style.display = "block";
  terminiEl.innerHTML = "";
  uslugeEl.innerHTML = "";
  naslovUsluge.style.display = "none";

  const sviTermini = generisiTermine();
  const zauzeti = await dohvatiZauzeteTermine(datum);
  const slobodni = filtrirajSlobodneTermine(sviTermini, zauzeti, datum);

  if (slobodni.length === 0) {
    terminiEl.innerHTML = "<p>Nema slobodnih termina za ovaj dan.</p>";
    return;
  }

  slobodni.forEach((vreme) => {
    const btn = document.createElement("button");
    btn.textContent = vreme;
    btn.addEventListener("click", () => prikaziUsluge(datum, vreme));
    terminiEl.appendChild(btn);
  });

  izabraniDatum = datum;
};

const prikaziUsluge = (datum, vreme) => {
  // Očisti prethodni izbor termina
  document.querySelectorAll("#termini button").forEach((btn) => {
    btn.classList.remove("selektovan");
  });

  // Obeleži selektovani termin
  const sviTermini = document.querySelectorAll("#termini button");
  sviTermini.forEach((btn) => {
    if (btn.textContent === vreme) {
      btn.classList.add("selektovan");
    }
  });

  naslovUsluge.style.display = "block";
  uslugeEl.innerHTML = "";

  usluge.forEach((usluga) => {
    const kartica = document.createElement("div");
    kartica.classList.add("usluga-kartica");

    kartica.innerHTML = `
        <img src="./img/sisanje.jpg" alt="${usluga.name}" class="usluga-slika" />
        <div class="usluga-info">
          <h3 class="usluga-naziv">${usluga.name}</h3>
          <p class="usluga-cena">${usluga.price} RSD</p>
          <div class="usluga-footer">
            <button class="usluga-dugme" data-usluga-id="${usluga.id}" data-usluga="${usluga.name}"  data-cena="${usluga.price}">Rezerviši</button>
          </div>
        </div>
      `;
    kartica.querySelector(".usluga-dugme").addEventListener("click", (e) => {
      izabranaUsluga = e.target.dataset.usluga;
      izabranaCena = e.target.dataset.cena;
      izabranaUslugaId = e.target.dataset.uslugaId;

      const modal = document.getElementById("rezervacija-modal");
      const info = document.getElementById("modal-info");

      const danUNedelji = daniUNedelji[izabraniDatum.getDay()];
      const datumFormatiran = izabraniDatum.toLocaleDateString("sr-RS");

      info.innerHTML = ` <div class="details">
      <div class="service">
        <span class="name">${izabranaUsluga}</span>
        <span class="price">${izabranaCena} RSD</span>
      </div>
      <div class="reservation">
        <span class="date">${datumFormatiran}</span>
        <span class="day">${danUNedelji}</span>
        <span class="time">${izabranoVreme}</span>
      </div>
    </div>`;

      modal.classList.remove("modal-skriven");
    });
    uslugeEl.appendChild(kartica);
  });

  izabranoVreme = vreme;

  document
    .getElementById("usluga")
    .scrollIntoView({ behavior: "smooth", block: "start" });
};

let usluge = [];

async function ucitajUsluge() {
  const { data, error } = await supabase.from("service").select("*");

  if (error) {
    console.error("Greška pri učitavanju usluga:", error.message);
    return;
  }
  usluge = data;
}

// Pokreni inicijalno generisanje kalendara
ucitajUsluge();
generisiKalendar();

function ocistiTermineIUsluge() {
  terminiEl.innerHTML = "";
  uslugeEl.innerHTML = "";
  containerTermini.style.display = "none";
  naslovTermini.style.display = "none";
  naslovUsluge.style.display = "none";

  // Takođe možeš resetovati izabrane vrednosti ako želiš:
  izabranoVreme = null;
  izabranaUsluga = null;
  izabranaCena = null;
  izabranaUslugaId = null;
  izabraniDatum = null;
}

document.getElementById("otkazi-rezervaciju").addEventListener("click", () => {
  document.getElementById("rezervacija-modal").classList.add("modal-skriven");
});

document
  .getElementById("potvrdi-rezervaciju")
  .addEventListener("click", async () => {
    if (!izabraniDatum || !izabranoVreme || !izabranaUslugaId) {
      alert("Niste izabrali sve potrebne podatke za rezervaciju.");
      return;
    }

    const korisnik = JSON.parse(localStorage.getItem("ulogovanKorisnik"));
    const user_id = korisnik?.id;

    if (!user_id) {
      alert("Niste prijavljeni. Molimo prijavite se ponovo.");
      window.location.href = "login.html";
      return;
    }

    // Sakrij modal za potvrdu, prikaži loading modal
    document.getElementById("rezervacija-modal").classList.add("modal-skriven");
    const modalRezultat = document.getElementById("rezultat-modal");
    const spinner = document.getElementById("spinner");
    const poruka = document.getElementById("rezultat-poruka");
    const dugmeZatvori = document.getElementById("zatvori-rezultat");

    modalRezultat.classList.remove("modal-skriven");
    spinner.style.display = "block";
    poruka.textContent = "Obrađujem rezervaciju...";
    dugmeZatvori.style.display = "none";

    const isoDatum = formatDateLocal(izabraniDatum);
    const vreme = izabranoVreme;
    const vreme_trajanja = 30;

    const { error } = await supabase.from("reservation").insert([
      {
        user_id: user_id,
        service_id: izabranaUslugaId,
        date: isoDatum,
        time: vreme,
        time_duration: vreme_trajanja,
      },
    ]);

    // Prikaži rezultat
    spinner.style.display = "none";
    dugmeZatvori.style.display = "block";

    if (error) {
      console.error("Greška:", error);
      if (error.code === "23505") {
        poruka.textContent =
          "Ovaj termin je upravo rezervisan od drugog korisnika. ❌";
      } else {
        poruka.textContent =
          "Došlo je do greške pri rezervaciji. Pokušajte ponovo. ❌";
      }
    } else {
      poruka.textContent = "Uspešno ste rezervisali termin! ✅";
      prikaziTermine(izabraniDatum);
      ocistiTermineIUsluge();
      document.querySelectorAll("#kalendar-dani button").forEach((btn) => {
        btn.classList.remove("selektovan");
      });
    }
  });

// Zatvori rezultat modal
document.getElementById("zatvori-rezultat").addEventListener("click", () => {
  document.getElementById("rezultat-modal").classList.add("modal-skriven");
});
