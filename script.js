document.addEventListener('DOMContentLoaded', function() {
    // API key - Replace this with your own from https://home.openweathermap.org/api_keys
    const apiKey = 'd2fd6107ca39e60ff3efde28332d58e7'; 
    const cityInput = document.getElementById('city-input');
    const searchBtn = document.getElementById('search-btn');
    const weatherData = document.getElementById('weather-data');
    
    
    // Weather condition to background image mapping
    const weatherBackgrounds = {
        'clear': [
            'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?...',
            'https://images.unsplash.com/photo-1501785888041-af3ef285b470?...'
        ],
        'clouds': [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?...',
            'https://images.unsplash.com/photo-1518837695005-2083093ee35b?...'
        ],
        'rain': [
            'https://images.unsplash.com/photo-1438449805896-28a666819a20?...',
            'https://images.unsplash.com/photo-1519692933481-e162a57d6721?...'
        ],
        'snow': [
            'https://images.unsplash.com/photo-1418985991508-e47386d96a71?...',
            'https://images.unsplash.com/photo-1542601098-8fc114e1e183?...'
        ],
        'thunderstorm': [
            'https://images.unsplash.com/photo-1605727218329-37c18327d213?...',
            'https://images.unsplash.com/photo-1542272201-b1ca555ef850?...'
        ],
        'drizzle': [
            'https://images.unsplash.com/photo-1438449805896-28a666819a20?...',
            'https://images.unsplash.com/photo-1519692933481-e162a57d6721?...'
        ],
        'mist': [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?...',
            'https://images.unsplash.com/photo-1518837695005-2083093ee35b?...'
        ],
        'default': [
            'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?...',
            'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?...'
        ]
    };
    
    // Default city on load
    getWeatherData('London');
    
    // Event listener for search button
    searchBtn.addEventListener('click', function() {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    });
    
    // Event listener for Enter key in input field
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const city = cityInput.value.trim();
            if (city) {
                getWeatherData(city);
            }
        }
    });


    function getWeatherData(city) {
        weatherData.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i> Loading weather data for ${city}...
            </div>
        `;
        
        // Fetch current weather
        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
        
        fetch(currentWeatherUrl)
            .then(response => {
                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error('Invalid API key. Please use your own OpenWeatherMap API key.');
                    } else if (response.status === 404) {
                        throw new Error('City not found. Please check the city name and try again.');
                    } else {
                        throw new Error('Unable to fetch weather data. Please try again later.');
                    }
                }
                return response.json();
            })
            .then(currentData => {
                // Fetch 5-day forecast
                const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;
                
                return fetch(forecastUrl)
                    .then(response => {
                        if (!response.ok) {
                            throw new Error('Unable to fetch forecast data.');
                        }
                        return response.json();
                    })
                    .then(forecastData => {
                        displayWeatherData(currentData, forecastData);
                        changeBackground(currentData.weather[0].main.toLowerCase());
                    });
            })
            .catch(error => {
                weatherData.innerHTML = `
                    <div class="error">
                        <i class="fas fa-exclamation-circle"></i> ${error.message}
                    </div>
                `;
            });
    }
    
    function changeBackground(weatherCondition) {
        let backgroundCategory;
        
        if (weatherBackgrounds[weatherCondition]) {
            backgroundCategory = weatherCondition;
        } else {
            backgroundCategory = 'default';
        }
        
        // Select a random image from the category
        const randomIndex = Math.floor(Math.random() * weatherBackgrounds[backgroundCategory].length);
        const newBackground = weatherBackgrounds[backgroundCategory][randomIndex];
        
        // Change the background with a fade effect
        document.body.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${newBackground}')`;
        
        // Add shine effect for clear weather
        if (weatherCondition.includes("clear")) {
            document.body.style.animation = "shine 5s infinite alternate";
        } else {
            document.body.style.animation = "none";
        }
    }
    
    function displayWeatherData(currentData, forecastData) {
        const current = currentData;
        const forecast = forecastData;

        const tempIconColor =
        current.main.temp < 25 ? '#3498db'  // blue up to 25°C
        : (current.main.temp <= 30 ? '#f39c12'
        : '#e74c3c');
        
        // Get unique days for forecast (next 5 days)
        const forecastDays = [];
        const displayedDays = new Set();
        
        forecast.list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const day = date.toLocaleDateString('en-US', { weekday: 'short' });
            
            if (!displayedDays.has(day) && forecastDays.length < 5) {
                displayedDays.add(day);
                forecastDays.push({
                    day: day,
                    icon: item.weather[0].icon,
                    temp: Math.round(item.main.temp)
                });
            }
        });
        
        // Convert wind speed from m/s to km/h
        const windSpeedKmh = (current.wind.speed * 3.6).toFixed(1);
        
        // Determine temperature class (hot or cold)
        const tempClass = current.main.temp > 20 ? 'hot' : 'cold';
        const tempPercentage = Math.min(100, Math.max(0, (current.main.temp + 20) / 40 * 100));
        
        weatherData.innerHTML = `
            <div class="dashboard">
                <div class="current-weather">
                    <h2 class="city-name">${current.name}, ${current.sys.country}</h2>
                    <p class="date">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <div class="weather-icon">
                        <img src="https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png" alt="${current.weather[0].description}">
                    </div>
                    <div class="temperature ${tempClass}">${Math.round(current.main.temp)}°C
                        <div class="temp-line" style="width: ${tempPercentage}%"></div>
                    </div>
                    <div class="description">${current.weather[0].description}</div>
                    
                    <div class="details">
                        <div class="detail-item">
                            <i class="fas fa-temperature-high" style="color:${tempIconColor}"></i>
                            <p>Feels like</p>
                            <p>${Math.round(current.main.feels_like)}°C</p>
                            <div class="temp-animation" id="temp-animation"></div>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-tint"></i>
                            <p>Humidity</p>
                            <p>${current.main.humidity}%</p>
                            <div class="humidity-animation" id="humidity-animation"></div>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-wind"></i>
                            <p>Wind Speed</p>
                            <p>${windSpeedKmh} km/h</p>
                            <div class="wind-animation" id="wind-animation"></div>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-compress-arrows-alt"></i>
                            <p>Pressure</p>
                            <p>${current.main.pressure} hPa</p>
                            <div class="pressure-animation" id="pressure-animation"></div>
                        </div>
                    </div>
                </div>
                
                <div class="forecast">
                    <h3 class="forecast-title">5-Day Forecast</h3>
                    <div class="forecast-container">
                        ${forecastDays.map(day => {
                            const forecastTempClass = day.temp > 20 ? 'hot' : 'cold';
                            const forecastTempPercentage = Math.min(100, Math.max(0, (day.temp + 20) / 40 * 100));
                            return `
                            <div class="forecast-item">
                                <div class="forecast-day">${day.day}</div>
                                <div class="forecast-icon">
                                    <img src="https://openweathermap.org/img/wn/${day.icon}.png" alt="Weather icon">
                                </div>
                                <div class="forecast-temp ${forecastTempClass}">${day.temp}°C
                                    <div class="forecast-temp-line" style="width: ${forecastTempPercentage}%"></div>
                                </div>
                            </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
        
        // Create animations
        createWindAnimation();
        createHumidityAnimation();
        createTemperatureAnimation();
        createPressureAnimation();
    }
    
    function createWindAnimation() {
        const windContainer = document.getElementById('wind-animation');
        if (!windContainer) return;
        
        for (let i = 0; i < 15; i++) {
            const particle = document.createElement('div');
            particle.className = 'wind-particle';
            
            const top = Math.random() * 100;
            const delay = Math.random() * 5;
            const duration = 2 + Math.random() * 3;
            
            particle.style.top = `${top}%`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `-${delay}s`;
            
            windContainer.appendChild(particle);
        }
    }
    
    function createHumidityAnimation() {
        const humidityContainer = document.getElementById('humidity-animation');
        if (!humidityContainer) return;
        
        for (let i = 0; i < 10; i++) {
            const drop = document.createElement('div');
            drop.className = 'humidity-drop';
            
            const left = Math.random() * 100;
            const delay = Math.random() * 5;
            const duration = 3 + Math.random() * 2;
            
            drop.style.left = `${left}%`;
            drop.style.animationDuration = `${duration}s`;
            drop.style.animationDelay = `-${delay}s`;
            
            humidityContainer.appendChild(drop);
        }
    }
    
    function createTemperatureAnimation() {
        const tempContainer = document.getElementById('temp-animation');
        if (!tempContainer) return;

        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'temp-particle';
            
            const left = Math.random() * 100;
            const delay = Math.random() * 4;
            const duration = 2 + Math.random() * 2;
            const size = 2 + Math.random() * 4;

            particle.style.left = `${left}%`;
            particle.style.bottom = `${Math.random() * 20}%`;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `-${delay}s`;
            
            const feelsLikeTemp = parseFloat(document.querySelector('.detail-item p:nth-of-type(2)').textContent);
            particle.style.background = feelsLikeTemp > 20 ? 'rgba(255, 107, 107, 0.6)' : 'rgba(109, 213, 237, 0.6)';

            tempContainer.appendChild(particle);
        }
    }
    
    function createPressureAnimation() {
        const pressureContainer = document.getElementById('pressure-animation');
        if (!pressureContainer) return;

        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'pressure-particle';
            
            const top = Math.random() * 100;
            const left = Math.random() * 100;
            const delay = Math.random() * 3;
            const duration = 2.5 + Math.random() * 2;

            particle.style.top = `${top}%`;
            particle.style.left = `${left}%`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `-${delay}s`;

            pressureContainer.appendChild(particle);
        }
    }
});
