import { createServer } from 'node:http';
import { getNotes, createNote, updateNote, deleteNote } from './db.js';

const PORT = 3000;
const HOST = '127.0.0.1';

const server = createServer(async (req, res) => {
    // разрешаем запросы со страницы на другом порту
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');

    if (req.method === 'PUT' && req.url.startsWith('/notes/')) {
        try {
            const id = Number(req.url.split('/')[2]);
            const buffers = [];
            for await (const chunk of req) buffers.push(chunk);
            const { description } = JSON.parse(Buffer.concat(buffers).toString());
            await updateNote(id, description);
            res.end(JSON.stringify({ status: true }));
        } catch (error) {
            const invalidJson = error instanceof SyntaxError;
            if (!invalidJson) console.error(error);
            res.writeHead(invalidJson ? 400 : 500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: false, error: invalidJson ? 'Invalid JSON' : 'Internal Server Error' }));
        }
        return;
    }

    // берём id из адреса и проверяем предел INT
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

    // браузер заранее спрашивает, можно ли отправить запрос
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/notes') {
        try {
            const buffers = [];
            for await (const chunk of req) buffers.push(chunk);
            const parsedData = JSON.parse(Buffer.concat(buffers).toString());
            const result = await createNote(parsedData);
            res.end(JSON.stringify(result));
        } catch (error) {
            const invalidJson = error instanceof SyntaxError;
            if (!invalidJson) console.error(error);
            res.writeHead(invalidJson ? 400 : 500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: false, error: invalidJson ? 'Invalid JSON' : 'Internal Server Error' }));
        }
        return;
    }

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

    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Not Found' }))
});

server.listen(PORT, HOST, () => {
    console.log(`Listening on ${HOST}:${PORT}`);
});