// Адрес сервера заметок
const SRV = 'http://127.0.0.1:3000'

// GET — список заметок с поиском
export async function getNotes(search = '') {
    const result = await fetch(`${SRV}/notes?search=${encodeURIComponent(search)}`)
    if (!result.ok) throw new Error('Не удалось загрузить заметки')

    const data = await result.json()
    return data
}

// POST — создание заметки
export async function createNote(note) {
    const result = await fetch(`${SRV}/notes`, { 
        method: 'POST',
        body: JSON.stringify(note)
    })
    const data = await result.json()
    return data
}

// DELETE — удаление по номеру
export async function deleteNote(id) {
    const result = await fetch(`${SRV}/notes/${id}`, { method: 'DELETE' })
    if (!result.ok) throw new Error('Не удалось удалить заметку')
}

// PUT — сохранение текста и форматирования
export async function updateNote(id, description) {
    await fetch(`${SRV}/notes/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ description })
    })
}