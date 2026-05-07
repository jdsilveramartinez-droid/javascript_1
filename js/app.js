// URL API
const url_api = "https://rickandmortyapi.com/api/character";

// =========================
// VARIABLES DE ESTADO
// =========================
let currentPage = 1;
let totalPages = 0; 
let nextPage = null;
let prevPage = null;
let originalData = [];
let filteredData = [];
let isLoading = false;

// =========================
// ELEMENTOS HTML
// =========================
const characterContainer = document.getElementById("character");
const nextButton = document.getElementById("nextButton");
const prevButton = document.getElementById("prevButton");
const loading = document.getElementById("loading");
const pageIndicator = document.getElementById("pageIndicator");
const genderFilter = document.getElementById("genderFilter");

// =========================
// OBTENER DATOS DE LA API
// =========================
async function requestData(url) {
  // 1. Si ya está cargando, ignoramos cualquier otro clic (Evita la doble orden)
  if (isLoading) return;

  try {
    isLoading = true;
    showLoading();
    
    // 2. Bloqueamos botones mientras esperamos la respuesta
    disableButtons();

    const response = await axios.get(url);
    const data = response.data;

    nextPage = data.info.next;
    prevPage = data.info.prev;
    totalPages = data.info.pages;

    originalData = data.results;
    genderFilter.value = "all";
    filteredData = [...originalData];

    renderHtml(filteredData);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  } catch (error) {
    console.log("Error:", error);
  } finally {
    // 3. Importante: Primero decimos que ya no está cargando
    isLoading = false;
    hideLoading();
    
    // 4. DESBLOQUEAMOS los botones según si hay o no página (UpdateButtons)
    // Esto hace que dejen de estar deshabilitados por el paso 2
    updateButtons();
    updatePageIndicator();
  }
}

// =========================
// RENDERIZAR PERSONAJES
// =========================
function renderHtml(data) {
  characterContainer.innerHTML = "";

  data.forEach(character => {
    characterContainer.innerHTML += `
      <li>
        <img src="${character.image}" alt="${character.name}">
        <h2>${character.name}</h2>
        <span>${character.gender}</span>
      </li>
    `;
  });
}

// =========================
// BOTONES DE NAVEGACIÓN
// =========================
nextButton.addEventListener("click", () => {
  if (nextPage && !isLoading) { // Doble validación por seguridad
    currentPage++;
    requestData(nextPage);
  }
});

prevButton.addEventListener("click", () => {
  if (prevPage && !isLoading) { // Doble validación por seguridad
    currentPage--;
    requestData(prevPage);
  }
});

// =========================
// FUNCIONES AUXILIARES
// =========================
function updateButtons() {
  // Si no hay página previa, se deshabilita. Si hay, se habilita.
  prevButton.disabled = prevPage === null;
  // Si no hay página siguiente, se deshabilita. Si hay, se habilita.
  nextButton.disabled = nextPage === null;
}

function disableButtons() {
  nextButton.disabled = true;
  prevButton.disabled = true;
}

function showLoading() {
  loading.classList.remove("hidden");
}

function hideLoading() {
  loading.classList.add("hidden");
}

function updatePageIndicator() {
  pageIndicator.textContent = `Página ${currentPage} de ${totalPages}`;
}

// =========================
// FILTRO GENERO
// =========================
genderFilter.addEventListener("change", (event) => {
  const value = event.target.value;

  if (value === "all") {
    filteredData = [...originalData];
  } else {
    filteredData = originalData.filter(character => character.gender === value);
  }

  renderHtml(filteredData);
});

// =========================
// INICIAR APP
// =========================
requestData(url_api);