import { Pool } from 'pg'

// Подключение к PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: '127.0.0.1',
  port: 5432,
  database: 'notes',
})

// Поиск по названию, новые заметки сверху
export async function getNotes(search = '') {
  return await pool.query(
    'SELECT id, title, description, date::text AS date FROM notes WHERE strpos(lower(title), lower($1)) > 0 ORDER BY id DESC',
    [search]
  )
}

// Добавление заметки и получение её номера
export async function createNote(note) {
  const res = await pool.query(
    'INSERT INTO notes (title, description, date) VALUES ($1, $2, $3) RETURNING id', [note.title, note.description, note.date])
  return { status: true, data: { ...note, id: res.rows[0].id } }
}

// Обновление содержимого по номеру
export async function updateNote(id, description) {
  await pool.query('UPDATE notes SET description = $1 WHERE id = $2', [description, id])
}

// Удаление из таблицы по номеру
export async function deleteNote(id) {
  const result = await pool.query('DELETE FROM notes WHERE id = $1', [id])
  return result.rowCount === 1
}

// Отладочный вывод результата вызова getNotes
console.log(getNotes())