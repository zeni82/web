// Редактор, автосохранение и запросы к серверу
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import debounce from 'lodash/debounce.js'
import { getNotes, createNote, deleteNote, updateNote } from './db.js'

// Отложенное сохранение каждой заметки
const saveNotes = {}

// Подключение Tiptap к странице
const editor = new Editor({
    element: document.querySelector('#editor'),
    extensions: [StarterKit],
    content: '',

    // Автосохранение после правки текста
    onUpdate: () => {
        const note = currentNote
        if (!note || !note.id) return

        note.description = editor.getJSON()
        if (!saveNotes[note.id]) saveNotes[note.id] = debounce(updateNote, 600)
        saveNotes[note.id](note.id, note.description)
    }
})

// Действия кнопок форматирования
const buttons = document.querySelectorAll('[data-tiptap-button]')
buttons.forEach((button) => {
    button.addEventListener('click', () => {
        const command = button.dataset.tiptapButton

        switch (command) {
            case 'bold':
                editor.chain().focus().toggleBold().run()
                break
            case 'italic':
                editor.chain().focus().toggleItalic().run()
                break
            case 'strike':
                editor.chain().focus().toggleStrike().run()
                break
            case 'code':
                editor.chain().focus().toggleCode().run()
                break
            case 'h1':
                editor.chain().focus().toggleHeading({ level: 1 }).run()
                break
            case 'h2':
                editor.chain().focus().toggleHeading({ level: 2 }).run()
                break
            case 'bulletList':
                editor.chain().focus().toggleBulletList().run()
                break
            case 'orderedList':
                editor.chain().focus().toggleOrderedList().run()
                break
            case 'blockquote':
                editor.chain().focus().toggleBlockquote().run()
                break
            case 'codeBlock':
                editor.chain().focus().toggleCodeBlock().run()
                break
        }

        updateActiveButtons()
    })
})

// Подсветка текущего форматирования
function updateActiveButtons() {
    const map = {
        bold: () => editor.isActive('bold'),
        italic: () => editor.isActive('italic'),
        strike: () => editor.isActive('strike'),
        code: () => editor.isActive('code'),
        h1: () => editor.isActive('heading', { level: 1 }),
        h2: () => editor.isActive('heading', { level: 2 }),
        bulletList: () => editor.isActive('bulletList'),
        orderedList: () => editor.isActive('orderedList'),
        blockquote: () => editor.isActive('blockquote'),
        codeBlock: () => editor.isActive('codeBlock'),
    }

    buttons.forEach((button) => {
        const command = button.dataset.tiptapButton
        const check = map[command]
        if (check && check()) {
            button.classList.add('is-active')
        } else {
            button.classList.remove('is-active')
        }
    })
}

// Обновление подсветки при смене выделения или текста
editor.on('selectionUpdate', updateActiveButtons)
editor.on('update', updateActiveButtons)

// Элементы страницы для работы с заметками
const iconHide = document.getElementById('hide')
const main = document.getElementById('main')
const createBtn = document.getElementById('newNote')
const modal = document.getElementById('shadow')
const saveBtn = document.getElementById('save-btn')
const closeBtn = document.getElementById('close-btn')
const title = document.getElementById('form-create__title')
const desc = document.getElementById('form-create__desc')
const date = new Date().toISOString().slice(0, 10)
const NOTES_KEY = 'notes'


// Сворачивание списка заметок
iconHide.addEventListener('click', () => {
    main.classList.toggle('main_navbar-hidden')
    iconHide.classList.toggle('rotated')
})

// Открытие пустой формы
createBtn.addEventListener('click', () => {
    title.value = ''
    desc.value = ''
    modal.style.display = 'flex'
})

// Закрытие формы
closeBtn.addEventListener('click', (e) => {
    e.preventDefault()
    modal.style.display = 'none'
})

// Создание заметки через сервер
saveBtn.addEventListener('click', async (e) => {
    e.preventDefault()
    const note = {
        title: title.value || "Новая заметка",
        description: {
            content: [{
                type: 'paragraph',
                content: [{
                    text: desc.value,
                    type: 'text'
                }]
            }],
            type: 'doc'
        },
        date: date
    }
    try {
        const res = await createNote(note)
        if (res.status === false) {
            console.log("что-то пошло не так при сохранении")
            return
        }
        notes.unshift(res.data)
        searchNotes()
        currentNote = res.data
        editor.commands.setContent(currentNote.description)
    } catch (e) {
        console.log(e)
    }
    modal.style.display = 'none'
    renderNavbar()
})


// Загрузка заметок при открытии страницы
const notes = await initDB()

// Сокращения дней недели
const days = [
    'вск',
    'пн',
    'вт',
    'ср',
    'чт',
    'пт',
    'сб'
]

// Карточка с датой и названием
function getNoteHTML(obj) {
    const mainEl = document.createElement('div')
    mainEl.classList.add('navbar__content-note')

    const dateEl = document.createElement('div')
    dateEl.classList.add('navbar__content-note-date')

    const num = document.createElement('div')
    num.classList.add('num')
    num.innerHTML = new Date(obj.date).getDate()

    const word = document.createElement('div')
    word.classList.add('word')
    word.innerHTML = days[new Date(obj.date).getDay()]

    const fullDate = document.createElement('div')
    fullDate.classList.add('fullDate')
    fullDate.innerHTML = obj.date

    dateEl.appendChild(num)
    dateEl.appendChild(word)
    dateEl.appendChild(fullDate)

    const descEl = document.createElement('div')
    descEl.classList.add('navbar__content-note-textpiece')

    const title = document.createElement('div')
    title.innerHTML = `<b>${obj.title}</b>`

    const description = document.createElement('div')

    descEl.appendChild(title)
    descEl.appendChild(description)

    mainEl.appendChild(dateEl)
    mainEl.appendChild(descEl)

    return mainEl
}

// Выбор первой заметки
let currentNote = notes[0] || null
if (currentNote) {
    editor.commands.setContent(currentNote.description)
}

// Начальная загрузка с обработкой ошибки
async function initDB() {
    try {
        return await getNotes()
    } catch (e) {
        console.log(e)
        return []
    }
}

// Состояние списка, поиска и удаления
const navbarEl = document.getElementById('navbar')
const search = document.getElementById('search')
search.addEventListener('input', searchNotes)
let visibleNotes = notes
let searchVersion = 0
const trashBtn = document.getElementById('deleteNote')
let deleting = false

// Удаление заметки после подтверждения
trashBtn.addEventListener('click', async () => {
    const note = currentNote
    if (!note || deleting || !confirm('Удалить заметку?')) return

    deleting = true
    trashBtn.disabled = true
    try {
        await deleteNote(note.id)
        saveNotes[note.id]?.cancel()
        delete saveNotes[note.id]
        const index = notes.indexOf(note)
        notes.splice(index, 1)
        visibleNotes = visibleNotes.filter(item => item !== note)
        searchNotes()
        if (currentNote === note) {
            currentNote = notes[index] || notes[index - 1] || null
            editor.commands.setContent(currentNote?.description || '', { emitUpdate: false })
        }
    } catch (error) {
        alert(error.message)
    } finally {
        deleting = false
        renderNavbar()
    }
})

// Поиск по названию через сервер
async function searchNotes() {
    const version = ++searchVersion
    try {
        const rows = await getNotes(search.value.trim())
        // Пропускаем ответ на предыдущий запрос
        if (version !== searchVersion) return
        visibleNotes = rows.map(row => {
            const note = notes.find(item => item.id === row.id)
            if (note) return note
            notes.push(row)
            return row
        })
        notes.sort((a, b) => b.id - a.id)
        renderNavbar()
    } catch (error) {
        if (version === searchVersion) navbarEl.textContent = error.message
    }
}

// Список заметок и выбор карточки
function renderNavbar() {
    trashBtn.disabled = !currentNote || deleting
    navbarEl.innerHTML = ''
    if (search.value.trim() && visibleNotes.length === 0) navbarEl.textContent = 'Заметки не найдены'
    for (const note of visibleNotes) {
        const noteHTML = getNoteHTML(note)
        if (note === currentNote) {
            noteHTML.classList.add('active-note')
        }
        noteHTML.addEventListener('click', () => {
            currentNote = note
            editor.commands.setContent(currentNote.description)
            renderNavbar()
        })
        navbarEl.appendChild(noteHTML)
    }
}

renderNavbar()