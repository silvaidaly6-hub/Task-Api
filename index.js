import express from 'express';
import 'dotenv/config';
import { Pool } from 'pg';

const app = express();
app.use(express.json());

const port = process.env.PORT;

console.log('PORT:', process.env.PORT);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

app.get('/api/test', (_request, response) => {
  response.json({ ok: true, message: 'Servidor de Paulina' });
});


app.get('/api/priorities', async (_request, response) => {
  /*const result = await pool.query('SELECT * FROM priorities');
  response.json(result.rows);*/

  try {
    const result = await pool.query('SELECT * FROM priorities');
    return response.json(result.rows);
  } 
  catch(error) {
    return response.status(500).json(error.message);
  }

  /*pool.query('SELECT * FROM priorities')
    .then((data) => response.json(data.rows))
    .catch((error) => response.json(error.message));*/
});

// Obtener tareas
app.get('/api/tasks', async (_request, response) => {
  try {
    const result = await pool.query('SELECT * FROM tasks');
    return response.json({ ok: true, data: result.rows });
  } 
  catch(error) {
    return response.status(500).json(error.message);
  }
});

// Obtener tarea por id
// Nota: de preferencia nunca pasar los parámetros SQL como se hace a continuación
app.get('/api/tasks/:id', async (request, response) => {
  try {
    const id = request.params.id;
    const result = await pool.query(`SELECT * FROM tasks WHERE id = ${id}`);
    return response.json({ ok: true, data: result.rows[0] });
  }
  catch(error) {
    return response.status(500).json(error.message);
  }
});

// Crear una nueva tarea
app.post('/api/tasks', async (request, response) => {
  try {
    const { title, description } = request.body;
    await pool.query(`INSERT INTO tasks (user_id, priority_id, title, description) VALUES (1, 2, $1, $2)`, [title, description]);
    return response.status(201).json({ ok: true });
  }
  catch(error) {
    return response.status(500).json(error.message);
  }
});

// Actualizar una tarea
app.put('/api/tasks/:id', async (request, response) => {
  try {
    const id = request.params.id;
    const { title, description } = request.body;
    await pool.query(`UPDATE tasks SET title = $1, description = $2 WHERE id = $3`, [title, description, id]);
    return response.status(200).json({ ok: true });
  }
  catch(error) {
    return response.status(500).json(error.message);
  }
});

// Borrar una tarea
app.delete('/api/tasks/:id', async (request, response) => {
  try {
    const id = request.params.id;
    await pool.query(`DELETE FROM tasks WHERE id = $1`, [id]);
    return response.json({ ok: true });
  }
  catch(error) {
    return response.status(500).json(error.message);
  }
});

// Marcar o desmarcar una tarea como completada
app.post('/api/tasks/toggle/:id', async (request, response) => {
  try {
    const id = request.params.id;
    await pool.query(`UPDATE tasks SET completed = NOT completed WHERE id = $1`, [id]);

    /*const task = await pool.query(`SELECT completed FROM tasks WHERE id = ${id}`);
    const isTaskCompleted = task.rows[0].completed;*/
    
    /*if (isTaskCompleted) {
      await pool.query(`UPDATE tasks SET completed = FALSE WHERE id = ${id}`);
    } else {
      await pool.query(`UPDATE tasks SET completed = TRUE WHERE id = ${id}`);
    }*/

    /*(isTaskCompleted) 
    ? await pool.query(`UPDATE tasks SET completed = FALSE WHERE id = ${id}`)
    : await pool.query(`UPDATE tasks SET completed = TRUE WHERE id = ${id}`);*/

    return response.json({ ok: true });
  }
  catch(error) {
    return response.status(500).json(error.message);
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
