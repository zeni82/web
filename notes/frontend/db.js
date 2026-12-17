const SRV = 'http://127.0.0.1:3000'

// fetch отправляет запрос, await ждёт ответ
export async function getNotes(search = '') {
    const result = await fetch(`${SRV}/notes?search=${encodeURIComponent(search)}`)
    if (!result.ok) throw new Error('Не удалось загрузить заметки')
    const data = await result.json()
    return data
}

export async function createNote(note) {
    const result = await fetch(`${SRV}/notes`, { 
        method: 'POST',
        body: JSON.stringify(note)
    })
    const data = await result.json()
    return data
}

export async function deleteNote(id) {
    const result = await fetch(`${SRV}/notes/${id}`, { method: 'DELETE' })
    if (!result.ok) throw new Error('Не удалось удалить заметку')
}

// отправляем текст вместе с форматированием
export async function updateNote(id, description) {
    await fetch(`${SRV}/notes/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ description })
    })
}