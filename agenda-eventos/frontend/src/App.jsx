import { useEffect, useState } from "react";

function App() {
  const [eventos, setEventos] = useState([]);
  const [tipoEvento, setTipoEvento] = useState("");
  const [fecha, setFecha] = useState("");
  const [lugar, setLugar] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  const API = "http://localhost:3000/eventos";

  // Obtener eventos
  const obtenerEventos = async () => {
    const response = await fetch(API);
    const data = await response.json();
    setEventos(data);
  };

  useEffect(() => {
    obtenerEventos();
  }, []);

  // Crear o actualizar evento
  const guardarEvento = async (e) => {
    e.preventDefault();

    if (editandoId) {
      // UPDATE
      await fetch(`${API}/${editandoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo_evento: tipoEvento,
          fecha,
          lugar,
        }),
      });
    } else {
      // CREATE
      await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo_evento: tipoEvento,
          fecha,
          lugar,
        }),
      });
    }

    setTipoEvento("");
    setFecha("");
    setLugar("");
    setEditandoId(null);

    obtenerEventos();
  };

  // Cargar datos para editar
  const editarEvento = (evento) => {
    setTipoEvento(evento.tipo_evento);
    setFecha(evento.fecha);
    setLugar(evento.lugar);
    setEditandoId(evento.id);
  };

  // Eliminar
  const eliminarEvento = async (id) => {
    await fetch(`${API}/${id}`, {
      method: "DELETE",
    });

    obtenerEventos();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Agenda de Eventos</h1>

      <form onSubmit={guardarEvento}>
        <input
          type="text"
          placeholder="Tipo de evento"
          value={tipoEvento}
          onChange={(e) => setTipoEvento(e.target.value)}
          required
        />
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Lugar"
          value={lugar}
          onChange={(e) => setLugar(e.target.value)}
          required
        />

        <button type="submit">
          {editandoId ? "Actualizar" : "Agregar"}
        </button>

        {editandoId && (
          <button
            type="button"
            onClick={() => {
              setEditandoId(null);
              setTipoEvento("");
              setFecha("");
              setLugar("");
            }}
            style={{ marginLeft: "10px" }}
          >
            Cancelar
          </button>
        )}
      </form>

      <h2>Lista de Eventos</h2>

      {eventos.length === 0 ? (
        <p>No hay eventos registrados</p>
      ) : (
        <ul>
          {eventos.map((evento) => (
            <li key={evento.id} style={{ marginBottom: "10px" }}>
              {evento.tipo_evento} - {evento.fecha.split("T")[0]} - {evento.lugar}

              <button
                onClick={() => editarEvento(evento)}
                style={{ marginLeft: "10px" }}
              >
                Editar
              </button>

              <button
                onClick={() => eliminarEvento(evento.id)}
                style={{ marginLeft: "5px" }}
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
