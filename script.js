

// 1. Temperature unit
// Load previously selected temperature unit
let unit = localStorage.getItem("weatherUnit") || "C";

// 2. Store live weather data
let weatherData = null;

// 3. Convert Celsius to Fahrenheit
function toFahrenheit(c) {
    return Math.round((c * 9 / 5) + 32);
}

// 4. Get weather condition from Open-Meteo weather codes
function getWeatherCondition(code) {
    if (code === 0 || code === 1) return "sunny";

    if ([2, 3, 45, 48].includes(code)) return "cloudy";

    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return "rain";
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";

    if ([95, 96, 99].includes(code)) return "storm";

    return "cloudy";
}

// 5. Get weather emoji
function getWeatherEmoji(condition) {
    const emojis = {
        sunny: "☀️",
        cloudy: "☁️",
        rain: "🌧️",
        snow: "❄️",
        storm: "⛈️"
    };

    return emojis[condition] || "🌤️";
}

// 6. Format temperature
function formatTemperature(c) {
    const temperature = unit === "C" ? Math.round(c) : toFahrenheit(c);
    return `${temperature}°${unit}`;
}

// 7. Get city coordinates
async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city. Please try again.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city name.");
    }

    return data.results[0];
}

// 8. Get live weather data
async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}

// 9. Convert API response into dashboard format
function formatWeatherData(city, data) {
    return {
        current: {
            city: city.name,
            temperature: data.current.temperature_2m,
            condition: getWeatherCondition(data.current.weather_code),
            humidity: data.current.relative_humidity_2m,
            wind: data.current.wind_speed_10m
        },

        daily: data.daily.time.map((date, index) => ({
            date: date,
            temperature: data.daily.temperature_2m_max[index],
            minTemperature: data.daily.temperature_2m_min[index],
            condition: getWeatherCondition(data.daily.weather_code[index])
        }))
    };
}

// 10. Render current weather
function renderCurrent(data) {
    document.getElementById("cityName").textContent = data.city;

    document.getElementById("currentTemp").textContent =
        formatTemperature(data.temperature);

    document.getElementById("currentEmoji").textContent =
        getWeatherEmoji(data.condition);

    document.getElementById("humidity").textContent =
        data.humidity + "%";

    document.getElementById("wind").textContent =
        data.wind + " km/h";
}

// 11. Render 7-day forecast
function renderForecast(days) {
    const forecastContainer = document.getElementById("forecast");
    forecastContainer.innerHTML = "";

    days.forEach(day => {
        const dayName = new Date(day.date + "T00:00:00")
            .toLocaleDateString("en-IN", { weekday: "short" });

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${dayName}</h3>
            <div class="weather-icon">${getWeatherEmoji(day.condition)}</div>
            <p>High: ${formatTemperature(day.temperature)}</p>
            <p>Low: ${formatTemperature(day.minTemperature)}</p>
        `;

        forecastContainer.appendChild(card);
    });
}

// 12. Render complete dashboard
function renderWeather() {
    if (!weatherData) return;

    renderCurrent(weatherData.current);
    renderForecast(weatherData.daily);
}

// 13. Search city and fetch live weather
async function searchCity(city) {
    const message = document.getElementById("searchMessage");
    const searchButton = document.querySelector('#searchForm button');

    message.textContent = "Loading weather data...";
    message.className = "loading";

    if (searchButton) searchButton.disabled = true;

    try {
        const cityData = await getCoordinates(city);

        console.log("City coordinates:", cityData);

        const apiData = await getWeather(
            cityData.latitude,
            cityData.longitude
        );

        console.log("Live weather data:", apiData);

        weatherData = formatWeatherData(cityData, apiData);
        // Remember last searched city
        localStorage.setItem("lastCity", cityData.name);

        renderWeather();

        message.textContent =
            `Live weather for ${cityData.name}, ${cityData.country}`;

    } catch (error) {
        console.error("Weather error:", error);

        message.textContent = error.message.includes("City not found")
            ? error.message
            : "Unable to load weather. Please check your internet connection and try again.";

    } finally {
        if (searchButton) searchButton.disabled = false;
        message.className = "";
    }
}

// 14. Celsius / Fahrenheit toggle
document.getElementById("unitToggle").addEventListener("click", function () {
    unit = unit === "C" ? "F" : "C";
    localStorage.setItem("weatherUnit", unit);

    this.textContent = unit === "C" ? "Switch to °F" : "Switch to °C";

    renderWeather();
});

// 15. Search city form
document.getElementById("searchForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const cityInput = document.getElementById("cityInput");
    const city = cityInput.value.trim();

    if (city === "") {
        document.getElementById("searchMessage").textContent =
            "Please enter a city name!";
        return;
    }

    searchCity(city);
    cityInput.value = "";
});

// Load previously searched city
const lastCity = localStorage.getItem("lastCity") || "Chennai";

searchCity(lastCity);

// Set correct temperature button text
document.getElementById("unitToggle").textContent =
    unit === "C" ? "Switch to °F" : "Switch to °C";
// Load saved favourite cities
let favoriteCities = [];

try {
    favoriteCities = JSON.parse(
        localStorage.getItem("favoriteCities")
    ) || [];

    if (!Array.isArray(favoriteCities)) {
        favoriteCities = [];
    }
} catch (error) {
    favoriteCities = [];
}

// Save favourite cities to localStorage
function saveFavorites() {
    localStorage.setItem(
        "favoriteCities",
        JSON.stringify(favoriteCities)
    );
}
// Display favourite cities

function renderFavorites() {

    const favoritesList = document.getElementById("favoritesList");

    favoritesList.innerHTML = "";

    favoriteCities.forEach((city, index) => {

        const cityWrapper = document.createElement("div");
        cityWrapper.className = "favorite-item";

        // City button
        const cityButton = document.createElement("button");
        cityButton.className = "favorite-city";
        cityButton.type = "button";
        cityButton.textContent = city.name;

        cityButton.addEventListener("click", async function () {

            try {
                const apiData = await getWeather(
                    Number(city.latitude),
                    Number(city.longitude)
                );

                weatherData = formatWeatherData(
                {
                    name: city.name
                },
                apiData
                );

                renderWeather();

document.getElementById("searchMessage").textContent =
    "Weather loaded for " + city.name;

                document.getElementById("searchMessage").textContent =
                    "Weather loaded for " + city.name;

            } catch (error) {
                alert("Unable to load city weather.");
            }

        });

        // Remove button
        const removeButton = document.createElement("button");
        removeButton.className = "remove-city";
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", "Remove " + city.name);

        removeButton.addEventListener("click", function () {

            favoriteCities.splice(index, 1);

            saveFavorites();
            renderFavorites();

        });

        cityWrapper.appendChild(cityButton);
        cityWrapper.appendChild(removeButton);

        favoritesList.appendChild(cityWrapper);

    });
}



// 19. Save City button functionality
const saveCityBtn = document.getElementById("saveCityBtn");

saveCityBtn.addEventListener("click", function () {

    if (!weatherData) {
        alert("Search for a city first!");
        return;
    }

    const city = weatherData.current.city;

    const alreadySaved = favoriteCities.some(
        item => item.name.toLowerCase() === city.toLowerCase()
    );

    if (alreadySaved) {
        alert("This city is already saved!");
        return;
    }

    // Get coordinates of the current city
    getCoordinates(city).then(cityData => {

        favoriteCities.push({
            name: cityData.name,
            latitude: cityData.latitude,
            longitude: cityData.longitude
        });

        saveFavorites();
        renderFavorites();

        alert(cityData.name + " added to favourites!");

    }).catch(error => {
        alert(error.message);
    });

});

// Display saved cities when website opens
    renderFavorites();