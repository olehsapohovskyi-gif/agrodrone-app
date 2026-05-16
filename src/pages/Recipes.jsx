import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openedRecipeId, setOpenedRecipeId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [pilotName, setPilotName] = useState("");
  const [comment, setComment] = useState("");
  const [height, setHeight] = useState("");
  const [width, setWidth] = useState("");
  const [liquidRate, setLiquidRate] = useState("");
  const [preparations, setPreparations] = useState([{ name: "", rate: "" }]);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert("Ошибка загрузки рецептов");
      console.error(error);
    } else {
      setRecipes(data);
    }

    setLoading(false);
  };

  const addPreparation = () => {
    setPreparations([...preparations, { name: "", rate: "" }]);
  };

  const updatePreparation = (index, field, value) => {
    const updated = [...preparations];
    updated[index][field] = value;
    setPreparations(updated);
  };

  const removePreparation = (index) => {
    setPreparations(preparations.filter((_, i) => i !== index));
  };

  const saveRecipe = async () => {
    if (!customerName.trim()) {
      alert("Введите имя заказчика");
      return;
    }

    if (!pilotName.trim()) {
      alert("Введите имя пилота");
      return;
    }

    const newRecipe = {
      customer_name: customerName,
      pilot_name: pilotName,
      comment,
      height: height || null,
      width: width || null,
      liquid_rate: liquidRate || null,
      preparations,
    };

    const { error } = await supabase.from("recipes").insert([newRecipe]);

    if (error) {
      alert("Ошибка сохранения рецепта");
      console.error(error);
      return;
    }

    setCustomerName("");
    setPilotName("");
    setComment("");
    setHeight("");
    setWidth("");
    setLiquidRate("");
    setPreparations([{ name: "", rate: "" }]);
    setIsModalOpen(false);

    fetchRecipes();
  };

  const deleteRecipe = async (id) => {
    const isConfirm = confirm("Удалить этот рецепт?");
    if (!isConfirm) return;

    const { error } = await supabase.from("recipes").delete().eq("id", id);

    if (error) {
      alert("Ошибка удаления рецепта");
      console.error(error);
      return;
    }

    setRecipes(recipes.filter((recipe) => recipe.id !== id));

    if (openedRecipeId === id) {
      setOpenedRecipeId(null);
    }
  };

  const filteredRecipes = recipes.filter((recipe) =>
    recipe.customer_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2>Книга рецептов</h2>

      <input
        placeholder="Поиск по имени заказчика"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <br />
      <br />

      <button onClick={() => setIsModalOpen(true)}>Добавить рецепт</button>

      <hr />

      {loading && <p>Загрузка...</p>}

      {!loading && filteredRecipes.length === 0 && <p>Рецептов пока нет</p>}

      {filteredRecipes.map((recipe) => {
        const isOpen = openedRecipeId === recipe.id;

        return (
          <div
            key={recipe.id}
            style={{
              border: "1px solid gray",
              padding: "15px",
              marginBottom: "12px",
              borderRadius: "8px",
            }}
          >
            <div
              onClick={() => setOpenedRecipeId(isOpen ? null : recipe.id)}
              style={{ cursor: "pointer" }}
            >
              <h3>{recipe.customer_name}</h3>
              <p>Пилот: {recipe.pilot_name}</p>
              <p>
                Дата:{" "}
                {new Date(recipe.created_at).toLocaleDateString("ru-RU")}
              </p>
              <p>{isOpen ? "Скрыть подробности ▲" : "Открыть подробности ▼"}</p>
            </div>

            {isOpen && (
              <div>
                <h4>Препараты:</h4>

                {recipe.preparations.map((prep, index) => (
                  <p key={index}>
                    {prep.name || `Препарат #${index + 1}`} — {prep.rate} л/га
                  </p>
                ))}

                <h4>Характеристики полёта:</h4>
                <p>Высота: {recipe.height} м</p>
                <p>Ширина захвата: {recipe.width} м</p>
                <p>Давка: {recipe.liquid_rate} л/га</p>

                {recipe.comment && (
                  <>
                    <h4>Комментарий:</h4>
                    <p>{recipe.comment}</p>
                  </>
                )}

                <button onClick={() => deleteRecipe(recipe.id)}>
                  Удалить рецепт
                </button>
              </div>
            )}
          </div>
        );
      })}

      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "#1e1e1e",
              padding: "25px",
              borderRadius: "10px",
              width: "500px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h3>Добавить рецепт</h3>

            <p>Имя заказчика</p>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Например: Иван Петров"
            />

            <p>Пилот</p>
            <input
              value={pilotName}
              onChange={(e) => setPilotName(e.target.value)}
              placeholder="Имя пилота"
            />

            <h4>Препараты</h4>

            {preparations.map((prep, index) => (
              <div key={index}>
                <p>Препарат #{index + 1}</p>

                <input
                  placeholder="Название препарата"
                  value={prep.name}
                  onChange={(e) =>
                    updatePreparation(index, "name", e.target.value)
                  }
                />

                <input
                  type="number"
                  placeholder="Норма л/га"
                  value={prep.rate}
                  onChange={(e) =>
                    updatePreparation(index, "rate", e.target.value)
                  }
                />

                {preparations.length > 1 && (
                  <button onClick={() => removePreparation(index)}>
                    Удалить
                  </button>
                )}
              </div>
            ))}

            <br />

            <button onClick={addPreparation}>Добавить препарат</button>

            <h4>Характеристики полёта</h4>

            <p>Высота полёта, м</p>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />

            <p>Ширина захвата, м</p>
            <input
              type="number"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />

            <p>Давка, л/га</p>
            <input
              type="number"
              value={liquidRate}
              onChange={(e) => setLiquidRate(e.target.value)}
            />

            <p>Комментарий</p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Например: кукуруза, пшеница, рапс..."
              rows="4"
              style={{ width: "100%" }}
            />

            <br />
            <br />

            <button onClick={saveRecipe}>Сохранить</button>

            <button onClick={() => setIsModalOpen(false)}>Отмена</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Recipes;