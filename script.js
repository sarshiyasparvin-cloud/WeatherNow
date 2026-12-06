

const searchForm = document.querySelector(".search-form");
const cityInput = document.querySelector("#city");
const cityName = document.querySelector(".current-weather h2");

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city !== "") {
        cityName.textContent = city;
    } else {
        alert("Please enter a city name!");
    }
});
