import { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Tasks from "./pages/Tasks";
import Recipes from "./pages/Recipes";
import Pilot from "./pages/Pilot";
import Weather from "./pages/Weather";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true"
  );

  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (login === "admin" && password === "agrocopter") {
      localStorage.setItem("isLoggedIn", "true");
      setIsLoggedIn(true);
      setError("");
    } else {
      setError("Неверный логин или пароль");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
    setLogin("");
    setPassword("");
  };

  if (!isLoggedIn) {
    return (
      <div className="app-container">
        <div className="header">
          <h1>AGROCOPTER System</h1>

          <div className="drone">
            <div className="drone-body"></div>
            <div className="propeller prop1"></div>
            <div className="propeller prop2"></div>
            <div className="propeller prop3"></div>
            <div className="propeller prop4"></div>
          </div>
        </div>

        <div
          style={{
            maxWidth: "420px",
            margin: "40px auto",
            padding: "25px",
            border: "1px solid rgba(0,255,115,0.35)",
            borderRadius: "16px",
            background: "rgba(6,18,10,0.85)",
            boxShadow: "0 0 35px rgba(0,255,115,0.18)",
          }}
        >
          <h2>Вход в систему</h2>

          <p>Логин</p>
          <input
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder="Введите логин"
          />

          <p>Пароль</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleLogin();
            }}
          />

          {error && <p style={{ color: "#ff6b6b" }}>{error}</p>}

          <button onClick={handleLogin}>Войти</button>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="app-container">
        <button className="logout-btn" onClick={handleLogout}>
          Выйти
        </button>
        <div className="header">
          <h1>
            <span style={{ color: "#00ff73" }}>AGROCOPTER</span> System
          </h1>

          <div className="drone">
            <div className="drone-body"></div>
            <div className="propeller prop1"></div>
            <div className="propeller prop2"></div>
            <div className="propeller prop3"></div>
            <div className="propeller prop4"></div>
          </div>
        </div>

        <nav className="navbar">
          <Link to="/">Задачи</Link>
          <Link to="/recipes">Рецепты</Link>
          <Link to="/pilot">Помощник пилота</Link>
          <Link to="/weather">Погода</Link>
        </nav>

        <Routes>
          <Route path="/" element={<Tasks />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/pilot" element={<Pilot />} />
          <Route path="/weather" element={<Weather />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;