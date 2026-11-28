const weatherCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache

export const WeatherService = {
  /**
   * Fetches 5-day weather forecast from Backend API (/api/weather/5days)
   * Reads OpenWeatherMap API Key from .env on backend
   * @param {string} cityName 
   * @returns {Promise<{ city: string, country: string, forecast: Array<{ date: string, dayName: string, temp: number, tempMin: number, tempMax: number, humidity: number, windSpeed: number, description: string, iconUrl: string, iconClass: string }> }>}
   */
  async get5DayForecast(cityName) {
    if (!cityName || !cityName.trim()) {
      throw new Error('Vui lòng nhập tên thành phố.');
    }

    const cleanCity = cityName.trim();
    const cacheKey = `5day_${cleanCity.toLowerCase()}`;
    const now = Date.now();

    // Check frontend cache
    if (weatherCache.has(cacheKey)) {
      const cached = weatherCache.get(cacheKey);
      if (now - cached.timestamp < CACHE_TTL_MS) {
        return cached.data;
      }
    }

    try {
      const response = await fetch(`/api/weather/5days?city=${encodeURIComponent(cleanCity)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Không thể kết nối đến máy chủ thời tiết.');
      }

      // Save to cache
      weatherCache.set(cacheKey, { timestamp: now, data });
      return data;
    } catch (err) {
      console.error('WeatherService Error:', err);
      throw err;
    }
  },

  /**
   * Legacy / direct Open-Meteo current weather fallback
   */
  async getWeatherByCity(cityName) {
    return this.get5DayForecast(cityName).then(res => {
      const current = res.forecast[0];
      return {
        city: res.city,
        country: res.country,
        temp: current.temp,
        description: current.description,
        iconClass: current.iconClass,
        iconUrl: current.iconUrl,
        windspeed: current.windSpeed
      };
    });
  }
};
