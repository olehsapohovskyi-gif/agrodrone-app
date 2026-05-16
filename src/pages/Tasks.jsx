import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const emptyPrep = { name: "", rate: "", unit: "л/га" };

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [weatherByTask, setWeatherByTask] = useState({});
  const [loadingWeatherId, setLoadingWeatherId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [openedTaskId, setOpenedTaskId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Все");
  const [activeTab, setActiveTab] = useState("new");

  const [taskType, setTaskType] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [hectares, setHectares] = useState("");
  const [fieldsCount, setFieldsCount] = useState("");
  const [cropType, setCropType] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [meetingLocation, setMeetingLocation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [taskPreparations, setTaskPreparations] = useState([{ ...emptyPrep }]);
  const [notes, setNotes] = useState("");
  const [assignedTo, setAssignedTo] = useState("Богдан_Олег");
  const [officeText, setOfficeText] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert("Ошибка загрузки задач");
      console.error(error);
    } else {
      setTasks(data || []);
    }

    setLoading(false);
  };

  const resetForm = () => {
    setEditingTaskId(null);
    setTaskType("");
    setCustomerName("");
    setCustomerPhone("");
    setHectares("");
    setFieldsCount("");
    setCropType("");
    setMeetingTime("");
    setMeetingLocation("");
    setLatitude("");
    setLongitude("");
    setTaskPreparations([{ ...emptyPrep }]);
    setNotes("");
    setAssignedTo("Богдан_Олег");
    setOfficeText("");
  };

  const closeModal = () => {
    resetForm();
    setIsModalOpen(false);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTaskId(task.id);
    setTaskType(task.task_type || "");
    setCustomerName(task.customer_name || "");
    setCustomerPhone(task.customer_phone || "");
    setHectares(task.hectares || "");
    setFieldsCount(task.fields_count || "");
    setCropType(task.crop_type || "");
    setMeetingTime(task.meeting_time || "");
    setMeetingLocation(task.meeting_location || "");
    setLatitude(task.latitude || "");
    setLongitude(task.longitude || "");
    setTaskPreparations(
      task.task_preparations?.length
        ? task.task_preparations
        : [{ ...emptyPrep }]
    );
    setNotes(task.notes || "");
    setAssignedTo(task.assigned_to || "Богдан_Олег");
    setOfficeText(task.office_text || "");
    setIsModalOpen(true);
  };

  const addPreparation = () => {
    setTaskPreparations([...taskPreparations, { ...emptyPrep }]);
  };

  const updatePreparation = (index, field, value) => {
    const updated = [...taskPreparations];
    updated[index][field] = value;
    setTaskPreparations(updated);
  };

  const removePreparation = (index) => {
    setTaskPreparations(taskPreparations.filter((_, i) => i !== index));
  };

  const extractCoordsFromText = (text) => {
    const match = text.match(/(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/);
    if (!match) return null;

    return {
      lat: match[1],
      lng: match[2],
    };
  };

  const fillCoordsFromGoogleText = () => {
    const coords = extractCoordsFromText(meetingLocation);

    if (!coords) {
      alert("Не нашёл координаты. Вставь координаты вида: 48.123456, 17.123456");
      return;
    }

    setLatitude(coords.lat);
    setLongitude(coords.lng);
  };

  const getMapLink = (task) => {
    if (task.latitude && task.longitude) {
      return `https://www.google.com/maps?q=${task.latitude},${task.longitude}`;
    }

    if (task.meeting_location?.startsWith("http")) {
      return task.meeting_location;
    }

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      task.meeting_location || ""
    )}`;
  };

  const saveTask = async () => {
    if (!taskType) return alert("Выберите вид задачи");

    if (
      (taskType === "Мапование" || taskType === "Обработка") &&
      !customerName.trim()
    ) {
      return alert("Введите имя заказчика");
    }

    if (
      (taskType === "Офисные задачи" || taskType === "Иное") &&
      !officeText.trim()
    ) {
      return alert("Введите текст задачи");
    }

    const payload = {
      task_type: taskType,
      customer_name: customerName || null,
      customer_phone: customerPhone || null,
      hectares: hectares || null,
      fields_count: fieldsCount || null,
      crop_type: cropType || null,
      meeting_time: meetingTime || null,
      meeting_location: meetingLocation || null,
      latitude: latitude || null,
      longitude: longitude || null,
      task_preparations: taskPreparations,
      preparations: taskPreparations
        .map((p) => `${p.name} ${p.rate} ${p.unit}`)
        .join(", "),
      notes: notes || null,
      assigned_to: assignedTo || null,
      office_text: officeText || null,
    };

    const request = editingTaskId
      ? supabase.from("tasks").update(payload).eq("id", editingTaskId)
      : supabase.from("tasks").insert([{ ...payload, status: "new" }]);

    const { error } = await request;

    if (error) {
      alert("Ошибка сохранения задачи");
      console.error(error);
      return;
    }

    closeModal();
    fetchTasks();
  };

  const deleteTask = async (id) => {
    if (!confirm("Удалить задачу?")) return;

    const { error } = await supabase.from("tasks").delete().eq("id", id);

    if (error) {
      alert("Ошибка удаления задачи");
      console.error(error);
      return;
    }

    setTasks(tasks.filter((task) => task.id !== id));
  };

  const updateStatus = async (id, status) => {
    const { error } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", id);

    if (error) {
      alert("Ошибка изменения статуса");
      console.error(error);
      return;
    }

    setTasks(tasks.map((task) => (task.id === id ? { ...task, status } : task)));
    setOpenedTaskId(null);
  };

  const getFlightStatus = (wind, rain) => {
    if (wind > 6 || rain > 1) {
      return { level: 0, text: "❌ Нельзя работать", color: "#ff4d4d" };
    }

    if (wind > 4 || rain > 0.3) {
      return { level: 1, text: "⚠️ Осторожно", color: "#ffcc00" };
    }

    return { level: 2, text: "✅ Хорошие условия", color: "#00ff73" };
  };

  const getWindDirection = (deg) => {
    if (deg > 315 || deg <= 45) return "Север";
    if (deg <= 135) return "Восток";
    if (deg <= 225) return "Юг";
    return "Запад";
  };

  const findBestWindow = (hourly) => {
    let bestStart = 0;
    let bestScore = -999;

    for (let i = 0; i < 24; i++) {
      const wind = hourly.windspeed_10m[i];
      const rain = hourly.precipitation[i];
      const temp = hourly.temperature_2m[i];

      const status = getFlightStatus(wind, rain);
      let score = status.level * 100 - wind * 5 - rain * 50;

      if (temp > 28) score -= 15;
      if (temp < 5) score -= 10;

      if (score > bestScore) {
        bestScore = score;
        bestStart = i;
      }
    }

    const startTime = new Date(hourly.time[bestStart]);
    const endIndex = Math.min(bestStart + 2, 23);
    const endTime = new Date(hourly.time[endIndex]);

    return {
      index: bestStart,
      start: startTime.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      end: endTime.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const checkTaskWeather = async (task) => {
    if (!task.latitude || !task.longitude) {
      alert("В задаче нет координат. Открой редактирование и добавь широту/долготу.");
      return;
    }

    setLoadingWeatherId(task.id);

    try {
      const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${task.latitude}` +
        `&longitude=${task.longitude}` +
        `&hourly=temperature_2m,windspeed_10m,winddirection_10m,precipitation` +
        `&forecast_days=2` +
        `&timezone=auto`;

      const res = await fetch(url);
      const data = await res.json();

      const hourly = data.hourly;
      const bestWindow = findBestWindow(hourly);

      const now = {
        temp: hourly.temperature_2m[0],
        wind: hourly.windspeed_10m[0],
        windDir: hourly.winddirection_10m[0],
        rain: hourly.precipitation[0],
        time: hourly.time[0],
      };

      const status = getFlightStatus(now.wind, now.rain);

      setWeatherByTask((prev) => ({
        ...prev,
        [task.id]: {
          now,
          status,
          bestWindow,
        },
      }));
    } catch (error) {
      console.error(error);
      alert("Не удалось получить погоду");
    } finally {
      setLoadingWeatherId(null);
    }
  };

  const renderWorkFields = () => (
    <>
      <p>Имя заказчика</p>
      <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />

      <p>Номер телефона заказчика</p>
      <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />

      <p>Количество гектар</p>
      <input type="number" value={hectares} onChange={(e) => setHectares(e.target.value)} />

      <p>Количество полей</p>
      <input type="number" value={fieldsCount} onChange={(e) => setFieldsCount(e.target.value)} />

      <p>Вид культуры</p>
      <input value={cropType} onChange={(e) => setCropType(e.target.value)} />

      <p>Время встречи</p>
      <input
        type="datetime-local"
        value={meetingTime}
        onChange={(e) => setMeetingTime(e.target.value)}
      />

      <p>Ссылка Google Maps или координаты</p>
      <input
        value={meetingLocation}
        onChange={(e) => setMeetingLocation(e.target.value)}
        placeholder="Например: 48.123456, 17.123456"
      />

      <button type="button" onClick={fillCoordsFromGoogleText}>
        Взять координаты из строки
      </button>

      <p>Широта</p>
      <input
        type="number"
        value={latitude}
        onChange={(e) => setLatitude(e.target.value)}
        placeholder="48.123456"
      />

      <p>Долгота</p>
      <input
        type="number"
        value={longitude}
        onChange={(e) => setLongitude(e.target.value)}
        placeholder="17.123456"
      />
    </>
  );

  const filteredTasks = tasks.filter((task) => {
    const text = [
      task.customer_name,
      task.customer_phone,
      task.crop_type,
      task.assigned_to,
      task.office_text,
      task.task_type,
    ]
      .join(" ")
      .toLowerCase();

    return (
      text.includes(search.toLowerCase()) &&
      (typeFilter === "Все" || task.task_type === typeFilter)
    );
  });

  const newTasks = filteredTasks.filter((task) => task.status === "new");
  const progressTasks = filteredTasks.filter((task) => task.status === "in_progress");
  const doneTasks = filteredTasks.filter((task) => task.status === "done");

  const statusBorder = {
    new: "rgba(0,255,115,0.65)",
    in_progress: "rgba(255,210,80,0.75)",
    done: "rgba(150,150,150,0.55)",
  };

  const renderTaskCard = (task) => {
    const isOpen = openedTaskId === task.id;
    const taskWeather = weatherByTask[task.id];

    return (
      <div
        key={task.id}
        style={{
          border: `1px solid ${statusBorder[task.status]}`,
          padding: "14px",
          marginBottom: "10px",
          borderRadius: "14px",
          textAlign: "left",
        }}
      >
        <div onClick={() => setOpenedTaskId(isOpen ? null : task.id)} style={{ cursor: "pointer" }}>
          <h3>{task.task_type}</h3>

          {task.customer_name && <p>Заказчик: {task.customer_name}</p>}
          {task.hectares && <p>Гектары: {task.hectares}</p>}
          {task.meeting_time && <p>Встреча: {task.meeting_time}</p>}
          {task.assigned_to && <p>Исполнитель: {task.assigned_to}</p>}

          {taskWeather && (
            <p style={{ color: taskWeather.status.color }}>
              {taskWeather.status.text} · лучше: {taskWeather.bestWindow.start}
            </p>
          )}

          <p>{isOpen ? "Скрыть ▲" : "Открыть ▼"}</p>
        </div>

        {isOpen && (
          <div>
            {(task.task_type === "Мапование" || task.task_type === "Обработка") && (
              <>
                <p>Телефон: {task.customer_phone}</p>
                <p>Полей: {task.fields_count}</p>
                <p>Культура: {task.crop_type}</p>

                {(task.meeting_location || (task.latitude && task.longitude)) && (
                  <p>
                    Гео:{" "}
                    <a href={getMapLink(task)} target="_blank" rel="noreferrer">
                      Открыть карту
                    </a>
                  </p>
                )}

                <p>
                  Координаты: {task.latitude || "—"}, {task.longitude || "—"}
                </p>

                <button onClick={() => checkTaskWeather(task)}>
                  {loadingWeatherId === task.id ? "Проверяю..." : "Проверить погоду"}
                </button>

                {taskWeather && (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "12px",
                      border: `1px solid ${taskWeather.status.color}`,
                      borderRadius: "12px",
                    }}
                  >
                    <h4 style={{ color: taskWeather.status.color }}>
                      {taskWeather.status.text}
                    </h4>

                    <p>🌡 Температура: {taskWeather.now.temp}°C</p>
                    <p>
                      🌬 Ветер: {taskWeather.now.wind} м/с (
                      {getWindDirection(taskWeather.now.windDir)})
                    </p>
                    <p>🌧 Осадки: {taskWeather.now.rain} мм</p>

                    <p>
                      ⭐ Лучшее окно: {taskWeather.bestWindow.start} –{" "}
                      {taskWeather.bestWindow.end}
                    </p>
                  </div>
                )}
              </>
            )}

            {task.task_type === "Обработка" && (
              <>
                <h4>Препараты:</h4>
                {(task.task_preparations || []).map((prep, index) => (
                  <p key={index}>
                    {prep.name || `Препарат #${index + 1}`} — {prep.rate} {prep.unit}
                  </p>
                ))}
                <p>Замечания: {task.notes}</p>
              </>
            )}

            {(task.task_type === "Офисные задачи" || task.task_type === "Иное") && (
              <p>Текст задачи: {task.office_text}</p>
            )}

            <p>Статус:</p>
            <select value={task.status} onChange={(e) => updateStatus(task.id, e.target.value)}>
              <option value="new">Новая</option>
              <option value="in_progress">В работе</option>
              <option value="done">Выполнена</option>
            </select>

            <br />
            <br />

            <button onClick={() => openEditModal(task)}>Редактировать</button>
            <button onClick={() => deleteTask(task.id)}>Удалить</button>
          </div>
        )}
      </div>
    );
  };

  const renderColumn = (title, list, status) => (
    <section
      style={{
        flex: 1,
        minWidth: "280px",
        padding: "15px",
        border: `1px solid ${statusBorder[status]}`,
        borderRadius: "16px",
        background: "rgba(6,18,10,0.55)",
      }}
    >
      <h3>
        {title} ({list.length})
      </h3>
      {list.length === 0 ? <p>Пусто</p> : list.map(renderTaskCard)}
    </section>
  );

  const currentList =
    activeTab === "new" ? newTasks : activeTab === "in_progress" ? progressTasks : doneTasks;

  return (
    <div>
      <h2>Задачи</h2>

      <button onClick={openCreateModal}>Поставить задачу</button>

      <br />
      <br />

      <input
        placeholder="Поиск: заказчик, телефон, культура, пилот..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
        <option value="Все">Все типы</option>
        <option value="Мапование">Мапование</option>
        <option value="Обработка">Обработка</option>
        <option value="Офисные задачи">Офисные задачи</option>
        <option value="Иное">Иное</option>
      </select>

      <hr />

      {loading && <p>Загрузка...</p>}

      {!loading && (
        <>
          <div>
            <button onClick={() => setActiveTab("new")}>Новые ({newTasks.length})</button>
            <button onClick={() => setActiveTab("in_progress")}>
              В работе ({progressTasks.length})
            </button>
            <button onClick={() => setActiveTab("done")}>Выполнены ({doneTasks.length})</button>
          </div>

          <br />

          {renderColumn(
            activeTab === "new"
              ? "Новые задачи"
              : activeTab === "in_progress"
              ? "В процессе"
              : "Выполненные",
            currentList,
            activeTab
          )}
        </>
      )}

      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.65)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 20,
          }}
        >
          <div
            style={{
              background: "#1e1e1e",
              padding: "25px",
              borderRadius: "10px",
              width: "560px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h3>{editingTaskId ? "Редактировать задачу" : "Поставить задачу"}</h3>

            <p>Вид задачи</p>
            <select value={taskType} onChange={(e) => setTaskType(e.target.value)}>
              <option value="">Выберите задачу</option>
              <option value="Мапование">Мапование</option>
              <option value="Обработка">Обработка</option>
              <option value="Офисные задачи">Офисные задачи</option>
              <option value="Иное">Иное</option>
            </select>

            {taskType === "Мапование" && (
              <>
                <h4>Мапование</h4>
                {renderWorkFields()}
              </>
            )}

            {taskType === "Обработка" && (
              <>
                <h4>Обработка</h4>
                {renderWorkFields()}

                <h4>Препараты</h4>
                {taskPreparations.map((prep, index) => (
                  <div key={index}>
                    <input
                      placeholder="Название препарата"
                      value={prep.name}
                      onChange={(e) => updatePreparation(index, "name", e.target.value)}
                    />
                    <input
                      type="number"
                      placeholder="Норма"
                      value={prep.rate}
                      onChange={(e) => updatePreparation(index, "rate", e.target.value)}
                    />
                    <select
                      value={prep.unit}
                      onChange={(e) => updatePreparation(index, "unit", e.target.value)}
                    >
                      <option value="л/га">л/га</option>
                      <option value="мл/га">мл/га</option>
                      <option value="кг/га">кг/га</option>
                      <option value="г/га">г/га</option>
                    </select>

                    {taskPreparations.length > 1 && (
                      <button onClick={() => removePreparation(index)}>
                        Удалить препарат
                      </button>
                    )}
                  </div>
                ))}

                <button onClick={addPreparation}>Добавить препарат</button>

                <p>Замечания</p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="3"
                  style={{ width: "100%" }}
                />

                <p>Задача для</p>
                <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
                  <option value="Богдан_Олег">Богдан_Олег</option>
                </select>
              </>
            )}

            {(taskType === "Офисные задачи" || taskType === "Иное") && (
              <>
                <h4>{taskType}</h4>
                <textarea
                  value={officeText}
                  onChange={(e) => setOfficeText(e.target.value)}
                  placeholder="Опишите задачу..."
                  rows="6"
                  style={{ width: "100%" }}
                />
              </>
            )}

            <br />
            <br />

            <button onClick={saveTask}>Сохранить</button>
            <button onClick={closeModal}>Отмена</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;