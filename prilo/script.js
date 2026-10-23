const iconHide = document.getElementById('iconHide');
const app = document.getElementById('app');

iconHide.addEventListener('click', function () {
    app.classList.toggle('app_navbar-hidden');
});

const days = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

const notes = [
    {
        title: 'Поход в магазин',
        description: 'Купить что-то, и ещё что-то, и ещё что-то',
        date: '2026-10-13'
    },
    {
        title: 'Выбрать билеты на самолёт',
        description: 'Будем использовать авиасейлс',
        date: '2026-11-13'
    },
    {
        title: 'Домофон подруги',
        description: '103',
        date: '2026-12-13'
    }
];

let currentNote = notes[1];

function getNoteHTML(note) {
    const root = document.createElement('div');
    root.classList.add('navbar__month-note');

    const date = document.createElement('div');
    date.classList.add('navbar__month-note-date');

    const num = document.createElement('div');
    num.classList.add('navbar__month-note-num');
    num.innerHTML = new Date(note.date).getDate();

    const day = document.createElement('div');
    day.classList.add('navbar__month-note-day');
    day.innerHTML = days[new Date(note.date).getDay()];

    const fullDate = document.createElement('div');
    fullDate.classList.add('navbar__month-note-full');
    fullDate.innerHTML = note.date;

    date.appendChild(num);
    date.appendChild(day);
    date.appendChild(fullDate);

    const desc = document.createElement('div');
    desc.classList.add('navbar__month-note-description');

    const title = document.createElement('div');
    title.innerHTML = `<b>${note.title}</b>`;

    const description = document.createElement('div');
    description.innerHTML = note.description.slice(0, 50);
    if (note.description.length > 50) {
        description.innerHTML += '...';
    }

    desc.appendChild(title);
    desc.appendChild(description);

    root.appendChild(date);
    root.appendChild(desc);

    return root;
}

const navbarElement = document.getElementById('navbar');
const search = document.getElementById('search');

function renderNavbar() {
    navbarElement.innerHTML = '';

    for (let note of notes) {
        if (note.title.toLowerCase().includes(search.value.toLowerCase())) {
            const noteHTML = getNoteHTML(note);

            if (note === currentNote) {
                noteHTML.classList.add('navbar__month-note_active');
            }

            noteHTML.addEventListener('click', function () {
                currentNote = note;
                renderNavbar();
                console.log(currentNote);
            });

            navbarElement.appendChild(noteHTML);
        }
    }
}

search.addEventListener('input', renderNavbar);
renderNavbar()