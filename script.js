// SAMPLE MOVIES - in case API fails or no results
const SAMPLE_MOVIES = [
  {
    title: "Fight Club",
    poster_path: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    release_date: "1999-10-15",
    vote_average: 8.4,
    id: 550,
  },
  {
    title: "Inception",
    poster_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    release_date: "2010-07-16",
    vote_average: 8.3,
    id: 27205,
  },
  {
    title: "The Dark Knight",
    poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    release_date: "2008-07-18",
    vote_average: 8.5,
    id: 155,
  },
];

// HTML/DOM elements
const movieGrid = document.getElementById("movie-grid"); // main grid for search results
const similarCarousel = document.getElementById("similar-movies-carousel"); // horizontal similar movies row
const similarSection = document.getElementById("similar-section"); // whole similar section container
const loadingText = document.getElementById("loading"); // "loading..." text

// constants
const BASE_IMAGE_URL = "https://image.tmdb.org/t/p/w500"; // TMDB image base url
// helper functions for loading
const showLoading = () => loadingText.classList.remove("hidden"); // show loading text
const hideLoading = () => loadingText.classList.add("hidden"); // hide loading text

// fetch movies from TMDB API
// query = what user typed, if blank show popular
async function fetchMovies(query) {
  showLoading(); // show loading while fetching
  try {
    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        Authorization:
          "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1OWU4N2M2ZTA2Nzg5MTM2ZDI3YTBmYzI1MTgzYmJiNiIsIm5iZiI6MTc2ODEzODcwNC40OTksInN1YiI6IjY5NjNhN2QwNWJhNGQ5NjM5NjE3MjA3NyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.pwnH2HcJENVdcqqaiyme23rRk9fXWyA1cyxShJ5qt1o",
      },
    };

    // decide url: search or popular
    let url = query
      ? `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(
          query
        )}&include_adult=false&language=en-US&page=1`
      : "https://api.themoviedb.org/3/movie/popular?language=en-US&page=1";

    const res = await fetch(url, options);

    const data = await res.json();
    // if no results, show sample movies
    displayMovies(data.results.length ? data.results : SAMPLE_MOVIES);
  } catch (err) {
    console.log("Error with api, Using sample movies");
    displayMovies(SAMPLE_MOVIES); // show sample movies on error
  } finally {
    hideLoading(); // hide loading in both success or fail
  }
}

// display main search movies in grid
function displayMovies(movies) {
  movieGrid.innerHTML = ""; // clear old movies
  similarSection.classList.add("hidden"); // hide similar movies initially

  movies.forEach((movie) => {
    // poster to show
    const poster = `${BASE_IMAGE_URL}${movie.poster_path}`;

    // create card div
    const card = document.createElement("div");
    card.className =
      "bg-slate-800 rounded-lg overflow-hidden shadow-lg hover:scale-105 transition cursor-pointer";
    card.innerHTML = `
      <img src="${poster}" alt="${
      movie.title
    }" class="w-full h-72 object-cover"/>
      <div class="p-3 space-y-1">
        <h4 class="font-semibold text-sm truncate">${movie.title}</h4>
        <p class="text-xs text-slate-400">${movie.release_date || "N/A"}</p>
        <p class="text-xs text-amber-400">⭐ ${movie.vote_average ?? "N/A"}</p>
      </div>
    `;

    // when you click on a movie, fetch similar movies
    card.addEventListener(
      "click",
      () => movie.id && fetchSimilarMovies(movie.id)
    );
    movieGrid.appendChild(card);
  });
}

// fetch similar movies based on clicked movie
async function fetchSimilarMovies(movieId) {
  showLoading(); // show loading
  try {
    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        Authorization:
          "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1OWU4N2M2ZTA2Nzg5MTM2ZDI3YTBmYzI1MTgzYmJiNiIsIm5iZiI6MTc2ODEzODcwNC40OTksInN1YiI6IjY5NjNhN2QwNWJhNGQ5NjM5NjE3MjA3NyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.pwnH2HcJENVdcqqaiyme23rRk9fXWyA1cyxShJ5qt1o",
      },
    };
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/${movieId}/similar?language=en-US&page=1`,
      options
    );
    const data = await res.json();
    displaySimilarMovies(data.results ? data.results : SAMPLE_MOVIES);
  } catch (err) {
    console.log("Using fallback similar movies:", err);
    displaySimilarMovies(SAMPLE_MOVIES);
  } finally {
    hideLoading(); // hide loading
  }
}

// show similar movies in horizontal scroll row
function displaySimilarMovies(movies) {
  similarCarousel.innerHTML = ""; // clear old similar movies
  similarSection.classList.remove("hidden"); // show section

  movies.forEach((movie) => {
    const poster = `${BASE_IMAGE_URL}${movie.poster_path}`;

    const card = document.createElement("div");
    card.className =
      "bg-slate-800 rounded-lg shadow-lg min-w-[120px] hover:scale-105 transition flex-shrink-0";
    card.innerHTML = `
      <img src="${poster}" alt="${
      movie.title
    }" class="w-full h-36 object-cover rounded-t"/>
      <div class="p-2">
        <h5 class="font-semibold text-xs truncate">${movie.title}</h5>
        <p class="text-xs text-slate-400">${
          movie.release_date?.slice(0, 4) || "N/A"
        }</p>
      </div>
    `;
    similarCarousel.appendChild(card);
  });
}

// search form submission
document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault(); // prevent page reload
  const query = document.getElementById("search").value;
  fetchMovies(query);
});

// initial load: show popular or sample movies
fetchMovies();
