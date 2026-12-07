

// Week 2 - WeatherNow Dashboard

// 1. Sample weather data
const sampleWeather = {
    current: {
        city: "Chennai",
        temperature: 32,
        condition: "sunny",
        humidity: 65,
        wind: 12
    },

    daily: [
        { date: "2026-12-08", temperature: 31, condition: "sunny" },
        { date: "2026-12-09", temperature: 29, condition: "cloudy" },
        { date: "2026-12-10", temperature: 28, condition: "rain" },
        { date: "2026-12-11", temperature: 30, condition: "sunny" },
        { date: "2026-12-12", temperature: 27, condition: "rain" },
        { date: "2026-12-13", temperature: 29, condition: "cloudy" },
        { date: "2026-12-14", temperature: 32, condition: "sunny" }
    ]
};

// 2. Temperature unit
let unit = "C";

// 3. Convert Celsius to Fahrenheit
function toFahrenheit(c) {
    return Math.round((c * 9 / 5) + 32);
}

// 4. Get weather emoji
function getWeatherEmoji(condition) {
    const emojis = {
        sunny: "☀️",
        cloudy: "☁️",
        rain: "🌧️"
    };

    return emojis[condition] || "🌤️";
}

// 5. Format temperature
function formatTemperature(c) {
    const temperature = unit === "C" ? c : toFahrenheit(c);
    return `${temperature}°${unit}`;
}

// 6. Render current weather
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

// 7. Render 7-day forecast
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
            <p>${formatTemperature(day.temperature)}</p>
        `;

        forecastContainer.appendChild(card);
    });
}

// 8. Render complete dashboard
function renderWeather() {
    renderCurrent(sampleWeather.current);
    renderForecast(sampleWeather.daily);
}

// 9. Celsius / Fahrenheit toggle
document.getElementById("unitToggle").addEventListener("click", function () {
    unit = unit === "C" ? "F" : "C";

    this.textContent = unit === "C" ? "Switch to °F" : "Switch to °C";

    renderWeather();
});

// 10. Search city form
document.getElementById("searchForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const cityInput = document.getElementById("cityInput");
    const city = cityInput.value.trim();
    const message = document.getElementById("searchMessage");

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    sampleWeather.current.city = city;
    message.textContent = `Showing sample weather for ${city}`;

    renderWeather();
    cityInput.value = "";
});

// 11. Display dashboard initially
renderWeather();
