import { WeatherService } from '../services/WeatherService.js';

export const WeatherWidget = {
  renderWidgetHtml() {
    return `
      <div class="card weather-widget-card">
        <div class="weather-widget-header">
          <h3><i class="fa-solid fa-cloud-sun" style="color:var(--accent-color);"></i> Dự Báo Thời Tiết 5 Ngày Điểm Đến</h3>
          <p style="font-size:var(--font-xs); color:var(--text-muted);">Cập nhật dữ liệu trực tiếp từ OpenWeatherMap API (Phía Backend)</p>
        </div>

        <form id="weather-search-form" class="weather-search-form">
          <div style="display:flex; gap:var(--spacing-2);">
            <input type="text" id="weather-city-input" class="form-control" placeholder="Nhập tên thành phố (Ví dụ: Hà Nội, Đà Nẵng, Tokyo...)" required>
            <button type="submit" class="btn btn-primary" id="weather-search-btn">
              <i class="fa-solid fa-magnifying-glass"></i> Xem thời tiết
            </button>
          </div>
        </form>

        <div class="weather-quick-cities" id="weather-quick-cities">
          <span style="font-size:var(--font-xs); color:var(--text-muted); font-weight:600;">Gợi ý nhanh:</span>
          <button type="button" class="btn-quick-city" data-city="Hà Nội">Hà Nội</button>
          <button type="button" class="btn-quick-city" data-city="Đà Nẵng">Đà Nẵng</button>
          <button type="button" class="btn-quick-city" data-city="Hồ Chí Minh">TP.HCM</button>
          <button type="button" class="btn-quick-city" data-city="Phú Quốc">Phú Quốc</button>
          <button type="button" class="btn-quick-city" data-city="Nha Trang">Nha Trang</button>
          <button type="button" class="btn-quick-city" data-city="Sapa">Sapa</button>
          <button type="button" class="btn-quick-city" data-city="Tokyo">Tokyo</button>
        </div>

        <div id="weather-result-box" class="weather-result-box">
          <div style="text-align:center; padding:var(--spacing-4); color:var(--text-muted);">
            <i class="fa-solid fa-cloud-sun" style="font-size:32px; color:var(--primary-color); opacity:0.6;"></i>
            <p style="font-size:var(--font-sm); margin-top:var(--spacing-2);">Nhập tên thành phố hoặc chọn điểm đến gợi ý để xem dự báo 5 ngày.</p>
          </div>
        </div>
      </div>
    `;
  },

  renderBadgeHtml(weather) {
    if (!weather) return '';
    return `
      <div class="weather-badge" title="Thời tiết hiện tại tại ${weather.city}">
        <i class="fa-solid ${weather.iconClass} weather-badge-icon"></i>
        <span><strong>${weather.city}:</strong> ${weather.temp}°C • ${weather.description}</span>
      </div>
    `;
  },

  async loadWeatherForCity(cityName) {
    const resultBox = document.getElementById('weather-result-box');
    if (!resultBox) return;

    resultBox.innerHTML = `
      <div style="text-align:center; padding:var(--spacing-6); color:var(--text-muted);">
        <i class="fa-solid fa-spinner fa-spin" style="font-size:28px; color:var(--primary-color);"></i>
        <p style="font-size:var(--font-sm); margin-top:var(--spacing-2);">Đang nạp dự báo thời tiết 5 ngày từ OpenWeatherMap backend...</p>
      </div>
    `;

    try {
      const data = await WeatherService.get5DayForecast(cityName);
      
      const forecastHtml = data.forecast.map((item, index) => {
        const isToday = index === 0;
        const iconElement = item.iconUrl 
          ? `<img src="${item.iconUrl}" alt="${item.description}" class="weather-5day-icon-img" />`
          : `<i class="fa-solid ${item.iconClass} weather-5day-fa-icon"></i>`;

        return `
          <div class="weather-day-card ${isToday ? 'today' : ''}">
            <div class="weather-day-header">
              <span class="weather-day-title">${isToday ? 'Hôm Nay' : item.dayName}</span>
              ${isToday ? '<span class="badge badge-primary">Hiện tại</span>' : ''}
            </div>
            <div class="weather-day-body">
              <div class="weather-icon-wrapper">
                ${iconElement}
              </div>
              <div class="weather-day-temp">${item.temp}°C</div>
              <div class="weather-day-range">${item.tempMin}°C ~ ${item.tempMax}°C</div>
              <div class="weather-day-desc" title="${item.description}">
                ${item.description}
              </div>
            </div>
            <div class="weather-day-footer">
              <div><i class="fa-solid fa-droplet" style="color:#0284c7;"></i> ${item.humidity}%</div>
              <div><i class="fa-solid fa-wind" style="color:#64748b;"></i> ${item.windSpeed} km/h</div>
            </div>
          </div>
        `;
      }).join('');

      resultBox.innerHTML = `
        <div class="weather-forecast-container">
          <div class="weather-forecast-header">
            <h4><i class="fa-solid fa-location-dot" style="color:var(--primary-color);"></i> Thời tiết 5 ngày tới tại <strong>${data.city}, ${data.country}</strong></h4>
            <span class="badge badge-outline"><i class="fa-solid fa-check-circle" style="color:var(--success-color);"></i> OpenWeatherMap Verified</span>
          </div>

          <div class="weather-5day-grid">
            ${forecastHtml}
          </div>
        </div>
      `;
    } catch (err) {
      resultBox.innerHTML = `
        <div style="background:#fee2e2; color:var(--danger-color); padding:var(--spacing-4); border-radius:var(--radius-md); font-size:var(--font-sm); text-align:center; border: 1px solid #fca5a5;">
          <i class="fa-solid fa-circle-exclamation" style="font-size:20px; margin-bottom:var(--spacing-1);"></i>
          <div><strong>Không thể tải dự báo thời tiết:</strong> ${err.message || 'Lỗi kết nối máy chủ.'}</div>
        </div>
      `;
    }
  },

  initEvents() {
    const form = document.getElementById('weather-search-form');
    const input = document.getElementById('weather-city-input');

    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const city = input.value.trim();
        if (city) {
          this.loadWeatherForCity(city);
        }
      });
    }

    document.querySelectorAll('.btn-quick-city').forEach(btn => {
      btn.addEventListener('click', () => {
        const city = btn.getAttribute('data-city');
        if (input) input.value = city;
        this.loadWeatherForCity(city);
      });
    });

    // Mặc định nạp thời tiết 5 ngày cho Hà Nội
    this.loadWeatherForCity('Hà Nội');
  }
};
