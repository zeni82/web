// HTTP-сервер и запросы к базе
import { createServer } from 'node:http';
import { getNotes, createNote, updateNote, deleteNote } from './db.js';

// Адрес и порт сервера
const PORT = 3000;
const HOST = '127.0.0.1';

const server = createServer(async (req, res) => {
    // Разрешаем странице отправлять запросы на сервер
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    
    // Сохранение изменений в заметке
    if (req.method === 'PUT' && req.url.startsWith('/notes/')) {
    const id = Number(req.url.split('/')[2])
    const buffers = []
    for await (const chunk of req) buffers.push(chunk)
    const { description } = JSON.parse(Buffer.concat(buffers).toString())
    await updateNote(id, description)
    res.end(JSON.stringify({ status: true }))
    return
    }

    // Удаление заметки по номеру из адреса
    const deletePath = /^\/notes\/([1-9]\d*)$/.exec(req.url);
    if (req.method === 'DELETE' && deletePath && Number(deletePath[1]) <= 2147483647) {
        try {
            const deleted = await deleteNote(Number(deletePath[1]));
            res.writeHead(deleted ? 204 : 404);
            res.end();
        } catch (error) {
            console.error(error);
            res.writeHead(500);
            res.end();
        }
        return;
    }

    // Ответ на предварительный запрос браузера
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Создание заметки из данных формы
    if (req.method === 'POST' && req.url === '/notes') {
        const buffers = []

        for await (const chunk of req){
            buffers.push(chunk)
        }

        const rawBody = Buffer.concat(buffers).toString()
        const parsedData = JSON.parse(rawBody)
        const result = await createNote(parsedData)
        res.end(JSON.stringify(result))
        return
    }

    // Выдача списка заметок с поиском
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/notes') {
        try {
            const { rows } = await getNotes(url.searchParams.get('search') || '')
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(rows))
        } catch (err) {
            console.error(err)
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Internal Server Error' }))
        }
        return
    }

    // Ответ для неизвестного маршрута
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Not Found' }))
});

// Запуск сервера
server.listen(PORT, HOST, () => {
    console.log(`Listening on ${HOST}:${PORT}`);
});