import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(__dirname));

/**
 * Maps OpenWeatherMap icon/condition code to FontAwesome icon class
 */
function mapOpenWeatherIconToFontAwesome(iconCode, weatherId) {
  if (weatherId >= 200 && weatherId < 300) return 'fa-cloud-bolt';
  if (weatherId >= 300 && weatherId < 600) return 'fa-cloud-rain';
  if (weatherId >= 600 && weatherId < 700) return 'fa-snowflake';
  if (weatherId >= 700 && weatherId < 800) return 'fa-smog';
  if (weatherId === 800) {
    return iconCode && iconCode.endsWith('n') ? 'fa-moon' : 'fa-sun';
  }
  if (weatherId === 801 || weatherId === 802) {
    return iconCode && iconCode.endsWith('n') ? 'fa-cloud-moon' : 'fa-cloud-sun';
  }
  return 'fa-cloud';
}

/**
 * Formats YYYY-MM-DD into Vietnamese day string (e.g., "Thứ Bảy, 05/09")
 */
function formatVietnameseDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = days[date.getDay()];
  const parts = dateStr.split('-');
  return `${dayName}, ${parts[2]}/${parts[1]}`;
}

/**
 * GET /api/weather/5days?city=CityName
 * Backend API to fetch 5-day weather forecast from OpenWeatherMap using API key from .env
 */
app.get('/api/weather/5days', async (req, res) => {
  try {
    const cityName = req.query.city || req.query.q;
    if (!cityName || !cityName.trim()) {
      return res.status(400).json({ error: 'Vui lòng cung cấp tên thành phố.' });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'Chưa cấu hình OPENWEATHER_API_KEY trong file .env trên Backend.'
      });
    }

    const cleanCity = cityName.trim();
    const openWeatherUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cleanCity)}&appid=${apiKey}&units=metric&lang=vi`;

    const response = await fetch(openWeatherUrl);
    const data = await response.json();

    if (!response.ok) {
      if (data.cod === '404' || response.status === 404) {
        return res.status(404).json({ error: `Không tìm thấy thông tin cho thành phố "${cleanCity}".` });
      }
      return res.status(response.status).json({
        error: data.message || 'Không thể lấy dữ liệu từ OpenWeatherMap.'
      });
    }

    if (!data.list || !Array.isArray(data.list)) {
      return res.status(500).json({ error: 'Dữ liệu thời tiết không hợp lệ.' });
    }

    // Group 3-hour forecasts by date (YYYY-MM-DD)
    const groupedByDate = {};
    data.list.forEach((item) => {
      const dateStr = item.dt_txt.split(' ')[0];
      if (!groupedByDate[dateStr]) {
        groupedByDate[dateStr] = [];
      }
      groupedByDate[dateStr].push(item);
    });

    // Extract up to 5 days of forecast
    const forecastDates = Object.keys(groupedByDate).slice(0, 5);
    const forecastList = forecastDates.map((dateStr) => {
      const dayItems = groupedByDate[dateStr];
      // Pick midday forecast item (12:00:00) or fallback to center item of the day
      const middayItem =
        dayItems.find((i) => i.dt_txt.includes('12:00:00')) ||
        dayItems[Math.floor(dayItems.length / 2)];

      const minTemp = Math.min(...dayItems.map((i) => i.main.temp_min));
      const maxTemp = Math.max(...dayItems.map((i) => i.main.temp_max));
      const weatherObj = middayItem.weather && middayItem.weather[0] ? middayItem.weather[0] : {};

      const rawDesc = weatherObj.description || 'Thời tiết bình thường';
      // Capitalize first letter of description
      const capitalizedDesc = rawDesc.charAt(0).toUpperCase() + rawDesc.slice(1);

      return {
        date: dateStr,
        dayName: formatVietnameseDate(dateStr),
        temp: Math.round(middayItem.main.temp),
        tempMin: Math.round(minTemp),
        tempMax: Math.round(maxTemp),
        humidity: middayItem.main.humidity,
        windSpeed: Math.round(middayItem.wind.speed * 3.6), // m/s to km/h
        description: capitalizedDesc,
        icon: weatherObj.icon || '01d',
        iconUrl: weatherObj.icon ? `https://openweathermap.org/img/wn/${weatherObj.icon}@2x.png` : null,
        iconClass: mapOpenWeatherIconToFontAwesome(weatherObj.icon, weatherObj.id)
      };
    });

    return res.json({
      city: data.city ? data.city.name : cleanCity,
      country: data.city ? data.city.country : 'VN',
      forecast: forecastList
    });
  } catch (error) {
    console.error('Error fetching 5-day weather forecast:', error);
    return res.status(500).json({ error: 'Lỗi hệ thống backend khi tải dự báo thời tiết.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server TravelViet Backend đang chạy tại http://localhost:${PORT}`);
  console.log(`OpenWeatherMap API Key được nạp từ .env: ${process.env.OPENWEATHER_API_KEY ? 'OK' : 'MISSING'}`);
});
