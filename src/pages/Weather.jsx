import { useState } from "react";

function Weather() {
  const [query, setQuery] = useState("");
  const [cities, setCities] = useState([]);
  const [weather, setWeather] = useState(null);
  const [selectedHour, setSelectedHour] = useState(0);
  const [bestHour, setBestHour] = useState(null);

  const searchCity = async (value) => {
    setQuery(value);
    if (value.length < 2) return;

    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${value}`
    );
    const data = await res.json();

    setCities(data.results || []);
  };

  const selectCity = async (city) => {
    setQuery(city.name);
    setCities([]);

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&hourly=temperature_2m,windspeed_10m,winddirection_10m,precipitation`
    );

    const data = await res.json();
    setWeather(data.hourly);

    findBestHour(data.hourly);
    setSelectedHour(0);
  };

  const getFlightStatus = (wind, rain) => {
    if (wind > 6 || rain > 1) return 0;
    if (wind > 4 || rain > 0.3) return 1;
    return 2;
  };

  const findBestHour = (hourly) => {
    let bestIndex = 0;
    let bestScore = -1;

    for (let i = 0; i < 24; i++) {
      const wind = hourly.windspeed_10m[i];
      const rain = hourly.precipitation[i];

      let score = getFlightStatus(wind, rain);

      if (score === 2) score += (5 - wind) * 0.1;

      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }

    setBestHour(bestIndex);
  };

  const getWindDirection = (deg) => {
    if (deg > 315 || deg <= 45) return "Север";
    if (deg <= 135) return "Восток";
    if (deg <= 225) return "Юг";
    return "Запад";
  };

  const getStatusVisual = (wind, rain) => {
    if (wind > 6 || rain > 1)
      return { text: "❌ НЕЛЬЗЯ ЛЕТАТЬ", color: "#ff4d4d" };

    if (wind > 4 || rain > 0.3)
      return { text: "⚠️ ОСТОРОЖНО", color: "#ffcc00" };

    return { text: "✅ МОЖНО ЛЕТАТЬ", color: "#00ff73" };
  };

  return (
    <div>
      <h2>Погода DJI PRO</h2>

      <input
        placeholder="Введите населённый пункт..."
        value={query}
        onChange={(e) => searchCity(e.target.value)}
      />

      {cities.length > 0 && (
        <div style={{ border: "1px solid gray" }}>
          {cities.map((city) => (
            <p
              key={city.id}
              onClick={() => selectCity(city)}
              style={{ cursor: "pointer" }}
            >
              {city.name}, {city.country}
            </p>
          ))}
        </div>
      )}

      {weather && (
        <div>
          <h3>Погода на 24 часа</h3>

          {bestHour !== null && (
            <div>
              <h3 style={{ color: "#00ff73" }}>
                ⭐ Лучшее время:{" "}
                {new Date(weather.time[bestHour]).toLocaleTimeString()}
              </h3>

              <button onClick={() => setSelectedHour(bestHour)}>
                Перейти к лучшему времени
              </button>
            </div>
          )}

          <input
            type="range"
            min="0"
            max="23"
            value={selectedHour}
            onChange={(e) => setSelectedHour(e.target.value)}
          />

          <p>
            Время:{" "}
            {new Date(weather.time[selectedHour]).toLocaleTimeString()}
          </p>

          {(() => {
            const temp = weather.temperature_2m[selectedHour];
            const wind = weather.windspeed_10m[selectedHour];
            const windDir = weather.winddirection_10m[selectedHour];
            const rain = weather.precipitation[selectedHour];

            const status = getStatusVisual(wind, rain);

            return (
              <div>
                <h2 style={{ color: status.color }}>{status.text}</h2>

                <p>🌡 Температура: {temp}°C</p>
                <p>
                  🌬 Ветер: {wind} м/с ({getWindDirection(windDir)})
                </p>
                <p>🌧 Осадки: {rain} мм</p>

                {selectedHour === bestHour && (
                  <p style={{ color: "#00ff73" }}>
                    ⭐ Это лучшее время для работы
                  </p>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

export default Weather;