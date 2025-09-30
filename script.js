// ===============================
// LANDING SCREEN HANDLER
// ===============================
const mainScreen = document.getElementById("mainScreen");
const letsGoBtn = document.getElementById("letsGoBtn");
const headerEl = document.getElementById("header");

// Show homepage when "Let's Go" is clicked
letsGoBtn.addEventListener("click", () => {
  mainScreen.style.display = "none";
  headerEl.style.display = "flex";
  loadDefaultMovies();
});

// ===============================
// CONFIG
// ===============================
const OMDB_API_KEY = "cdbb4daf"; 
const resultsEl = document.getElementById("results");
const searchBtn = document.getElementById("searchBtn");
const queryInput = document.getElementById("query");

// Modal Elements
const modalWrap = document.getElementById("modalWrap");
const modalPoster = document.getElementById("modalPoster");
const modalTitle = document.getElementById("modalTitle");
const modalYear = document.getElementById("modalYear");
const modalRuntime = document.getElementById("modalRuntime");
const modalGenres = document.getElementById("modalGenres");
const modalPlot = document.getElementById("modalPlot");
const ratingStars = document.getElementById("ratingStars");
const reviewText = document.getElementById("reviewText");
const reviewerNameInput = document.getElementById("reviewerName");
const reviewsList = document.getElementById("reviewsList");
const saveReviewBtn = document.getElementById("saveReview");
const clearReviewsBtn = document.getElementById("clearReviews");
const closeModalBtn = document.getElementById("closeModal");

// ===============================
// FUNCTIONS
// ===============================
async function searchMovies(query) {
  resultsEl.innerHTML = `<p style="text-align:center">Loading...</p>`;
  const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.Response === "False") {
    resultsEl.innerHTML = `<p style="text-align:center">No results found</p>`;
    return;
  }

  resultsEl.innerHTML = "";
  data.Search.forEach(movie => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="poster" style="background-image:url('${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450?text=No+Image"}')"></div>
      <div class="card-body">
        <div class="title">${movie.Title}</div>
        <div class="meta">${movie.Year}</div>
        <button data-id="${movie.imdbID}">View / Review</button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => openModal(movie.imdbID));
    resultsEl.appendChild(card);
  });
}

async function fetchMovieDetails(id) {
  const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${id}&plot=full`;
  const res = await fetch(url);
  return res.json();
}

async function openModal(imdbID) {
  const movie = await fetchMovieDetails(imdbID);
  modalPoster.style.backgroundImage = `url('${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450?text=No+Image"}')`;
  modalTitle.textContent = movie.Title;
  modalYear.textContent = `Year: ${movie.Year}`;
  modalRuntime.textContent = `Runtime: ${movie.Runtime}`;
  modalGenres.textContent = `Genre: ${movie.Genre}`;
  modalPlot.textContent = movie.Plot;
  modalWrap.setAttribute("aria-hidden", "false");

  reviewerNameInput.value = "";
  reviewText.value = "";
  renderStars(imdbID, 0); // Empty stars for new reviewer
  loadReviews(imdbID);
}

function renderStars(imdbID, rating = null) {
  ratingStars.innerHTML = "";
  let currentRating = rating !== null ? rating : (localStorage.getItem(`rating_${imdbID}`) || 0);

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement("span");
    star.textContent = "★";
    star.className = i <= currentRating ? "star active" : "star";

    star.addEventListener("click", () => {
      localStorage.setItem(`rating_${imdbID}`, i);
      renderStars(imdbID, i);
    });

    ratingStars.appendChild(star);
  }
}

function loadReviews(imdbID) {
  const reviews = JSON.parse(localStorage.getItem(`reviews_${imdbID}`) || "[]");
  reviewsList.innerHTML = "";

  reviews.forEach(r => {
    const div = document.createElement("div");
    div.className = "review";
    div.textContent = `${r.rating}★ / ${r.text} ~${r.name}`;
    reviewsList.appendChild(div);
  });

  saveReviewBtn.onclick = () => {
    const text = reviewText.value.trim();
    const name = reviewerNameInput.value.trim() || "Anonymous";
    const rating = localStorage.getItem(`rating_${imdbID}`) || 0;

    if (text) {
      reviews.push({ name, text, rating });
      localStorage.setItem(`reviews_${imdbID}`, JSON.stringify(reviews));

      // Reset fields for next reviewer
      reviewText.value = "";
      reviewerNameInput.value = "";
      localStorage.removeItem(`rating_${imdbID}`);
      renderStars(imdbID, 0);
      loadReviews(imdbID);
    }
  };

  clearReviewsBtn.onclick = () => {
    localStorage.removeItem(`reviews_${imdbID}`);
    localStorage.removeItem(`rating_${imdbID}`);
    reviewText.value = "";
    reviewerNameInput.value = "";
    renderStars(imdbID, 0);
    loadReviews(imdbID);
  };
}

// ===============================
// EVENT LISTENERS
// ===============================
closeModalBtn.addEventListener("click", () => {
  modalWrap.setAttribute("aria-hidden", "true");
});

searchBtn.addEventListener("click", () => {
  const query = queryInput.value.trim();
  if (query) searchMovies(query);
});

// ===============================
// DEFAULT MOVIES
// ===============================
const defaultMovieIDs = [
  "tt20850406","tt12735488","tt7159382","tt6727296",
  "tt9389998","tt15433956","tt13349716","tt1447500",
  "tt27540542","tt25433734","tt2631186","tt7838252",
];

async function loadDefaultMovies() {
  resultsEl.innerHTML = "";
  for (let id of defaultMovieIDs) {
    const movie = await fetchMovieDetails(id);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="poster" style="background-image:url('${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450?text=No+Image"}')"></div>
      <div class="card-body">
        <div class="title">${movie.Title}</div>
        <div class="meta">${movie.Year}</div>
        <button data-id="${movie.imdbID}">View / Review</button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => openModal(movie.imdbID));
    resultsEl.appendChild(card);
  }
}


