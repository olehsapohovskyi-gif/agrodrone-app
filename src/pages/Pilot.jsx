import { useState } from "react";

const DRONES = {
  "DJI T50": {
    tank: 40,
    baseSpeed: 22,
  },
  "DJI T100": {
    tank: 75,
    baseSpeed: 26,
  },
};

function Pilot() {
  const [droneModel, setDroneModel] = useState("DJI T50");
  const [hectares, setHectares] = useState("");
  const [liquidRate, setLiquidRate] = useState("");
  const [wind, setWind] = useState("");

  const [preparations, setPreparations] = useState([
    { name: "", rate: "", unit: "л/га" },
  ]);

  const [result, setResult] = useState(null);

  const addPreparation = () => {
    setPreparations([...preparations, { name: "", rate: "", unit: "л/га" }]);
  };

  const updatePreparation = (index, field, value) => {
    const updated = [...preparations];
    updated[index][field] = value;
    setPreparations(updated);
  };

  const convertToLiters = (value, unit) => {
    if (unit === "л/га") return value;
    if (unit === "мл/га") return value / 1000;
    return 0;
  };

  const calculateSmartSpeed = (rate, wind, baseSpeed) => {
    let speed = baseSpeed;

    if (rate > 30) speed -= 6;
    else if (rate > 20) speed -= 4;
    else if (rate > 10) speed -= 2;

    if (wind > 5) speed -= 4;
    else if (wind > 3) speed -= 2;

    return Math.max(speed, 10);
  };

  const calculateWidth = (speed, wind) => {
    let width = speed / 3;

    if (wind > 5) width -= 1.5;
    else if (wind > 3) width -= 1;

    return Math.max(width, 5);
  };

  const calculate = () => {
    const area = Number(hectares);
    const liquid = Number(liquidRate);
    const windValue = Number(wind);

    if (!area || !liquid) {
      alert("Введите гектары и расход");
      return;
    }

    const drone = DRONES[droneModel];

    const speed = calculateSmartSpeed(liquid, windValue, drone.baseSpeed);
    const width = calculateWidth(speed, windValue);

    const height =
      windValue > 4 ? "2.5–3 м" : liquid > 25 ? "2.5–3 м" : "3–4 м";

    const totalLiquid = area * liquid;
    const tanksCount = Math.ceil(totalLiquid / drone.tank);

    // производительность (га/час)
    const productivity = (speed * width) / 10;

    const timePerTank = drone.tank / liquid / productivity * 60;
    const totalTime = area / productivity * 60;

    const calculatedPreparations = preparations.map((prep) => {
      const rate = Number(prep.rate);
      return {
        name: prep.name || "Без названия",
        total: area * rate,
        unit: prep.unit,
      };
    });

    const liquidPreparationsLiters = calculatedPreparations.reduce(
      (sum, prep) =>
        sum + convertToLiters(prep.total, prep.unit.replace("/га", "")),
      0
    );

    const water = totalLiquid - liquidPreparationsLiters;

    let warnings = [];

    if (windValue > 6)
      warnings.push("⚠️ Сильный ветер — не рекомендуется работать");
    if (liquid > 35)
      warnings.push("⚠️ Очень высокий расход — снизь скорость");
    if (liquid < 5)
      warnings.push("⚠️ Малый расход — риск плохого покрытия");

    setResult({
      totalLiquid,
      water,
      tanksCount,
      speed,
      height,
      width: width.toFixed(1),
      productivity: productivity.toFixed(2),
      timePerTank: timePerTank.toFixed(1),
      totalTime: totalTime.toFixed(1),
      warnings,
      preparations: calculatedPreparations,
    });
  };

  return (
    <div>
      <h2>DJI Pilot Assistant PRO</h2>

      <p>Дрон</p>
      <select value={droneModel} onChange={(e) => setDroneModel(e.target.value)}>
        <option>DJI T50</option>
        <option>DJI T100</option>
      </select>

      <p>Площадь (га)</p>
      <input type="number" value={hectares} onChange={(e) => setHectares(e.target.value)} />

      <p>Расход (л/га)</p>
      <input type="number" value={liquidRate} onChange={(e) => setLiquidRate(e.target.value)} />

      <p>Ветер (м/с)</p>
      <input type="number" value={wind} onChange={(e) => setWind(e.target.value)} />

      <h3>Препараты</h3>

      {preparations.map((prep, index) => (
        <div key={index}>
          <input
            placeholder="Название"
            value={prep.name}
            onChange={(e) => updatePreparation(index, "name", e.target.value)}
          />
          <input
            type="number"
            placeholder="Норма"
            value={prep.rate}
            onChange={(e) => updatePreparation(index, "rate", e.target.value)}
          />
        </div>
      ))}

      <button onClick={addPreparation}>Добавить препарат</button>

      <br /><br />

      <button onClick={calculate}>Рассчитать миссию</button>

      {result && (
        <div>
          <h3>План миссии</h3>

          <p>Всего смеси: {result.totalLiquid.toFixed(1)} л</p>
          <p>Баков: {result.tanksCount}</p>

          <h4>Полёт:</h4>
          <p>Скорость: {result.speed} км/ч</p>
          <p>Высота: {result.height}</p>
          <p>Захват: {result.width} м</p>

          <h4>Эффективность:</h4>
          <p>Производительность: {result.productivity} га/ч</p>
          <p>Время на бак: {result.timePerTank} мин</p>
          <p>Общее время: {result.totalTime} мин</p>

          <h4>Вода:</h4>
          <p>{result.water.toFixed(1)} л</p>

          {result.warnings.length > 0 && (
            <>
              <h4>Предупреждения:</h4>
              {result.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Pilot;