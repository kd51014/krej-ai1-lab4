const WeatherApp = class {
    constructor(apiKey, resultBlockSelector){
        this.apiKey = apiKey;
        this.resultBlock = document.querySelector(resultBlockSelector);

        this.currentWeatherLink = `https://api.openweathermap.org/data/2.5/weather?q={query}&appid=${apiKey}&units=metric`;
        this.forecastLink = `https://api.openweathermap.org/data/2.5/forecast?q={query}&appid=${apiKey}&units=metric`;

        this.currentWeather = undefined;
        this.forecast = undefined;
    }

    //  XMLHTTPREQUEST
    getCurrentWeather(query) {
        let url = this.currentWeatherLink.replace("{query}", query);

        let req = new XMLHttpRequest();
        req.open("GET", url, true);

        req.addEventListener("load", () => {
            console.log("Current weather response:", req.responseText);
            this.currentWeather = JSON.parse(req.responseText);
            this.drawWeather();
        });

        req.send();
    }

    //  FETCH
    getForecast(query) {
        let url = this.forecastLink.replace("{query}", query);

        fetch(url)
        .then(response => response.json())
        .then(data => {
            console.log("Forecast response:", data);
            this.forecast = data.list;
            this.drawWeather();
        });
    }

    getWeather(query){
        this.resultBlock.innerHTML = `<div class="loading"> Pobieranie danych...</div>`;
        this.getCurrentWeather(query);
        this.getForecast(query);
    }

    drawWeather() {
        if (!this.currentWeather || !this.forecast) return;

        this.resultBlock.innerHTML = '';

        // current weather
        const date = new Date(this.currentWeather.dt * 1000);
        const weatherBlock = this.createWeatherBlock(
            `${date.toLocaleDateString("pl-PL")} ${date.toLocaleTimeString("pl-PL")}`,
            this.currentWeather.main.temp,
            this.currentWeather.main.feels_like,
            this.currentWeather.weather[0].icon,
            this.currentWeather.weather[0].description
        );

        this.resultBlock.appendChild(weatherBlock);

        // forecast
        for (let weather of this.forecast) {
            const date = new Date(weather.dt * 1000);

            const block = this.createWeatherBlock(
                `${date.toLocaleDateString("pl-PL")} ${date.toLocaleTimeString("pl-PL")}`,
                weather.main.temp,
                weather.main.feels_like,
                weather.weather[0].icon,
                weather.weather[0].description
            );

            this.resultBlock.appendChild(block);
        }
    }

    createWeatherBlock(dateString, temperature, feelsLikeTemperature, iconName, description){
        const weatherBlock = document.createElement("div");
        weatherBlock.className = "weather-block";

        weatherBlock.innerHTML = `
            <div class="weather-date">${dateString}</div>
            <img class="weather-icon" src="https://openweathermap.org/img/wn/${iconName}@2x.png">
            <div class="weather-temperature">${temperature.toFixed(1)} °C</div>
            <div class="weather-temperature-feels-like">Odczuwalna: ${feelsLikeTemperature.toFixed(1)} °C</div>
            <div class="weather-description">${description}</div>
        `;

        return weatherBlock;
    }
};

document.weatherApp = new WeatherApp("7ded80d91f2b280ec979100cc8bbba94", "#weather-results-container");

document.querySelector("#checkButton").addEventListener("click", function(){
    const query = document.querySelector("#locationInput").value;
    document.weatherApp.getWeather(query);
});
