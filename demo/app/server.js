// TaskDesk demo application.
// DELIBERATELY BUGGY AND INSECURE: it exists only as a practice target for the QA agents.
// It listens on 127.0.0.1 only. Never deploy it or expose it to a network.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4010;
const PUBLIC = path.join(__dirname, 'public');

const users = [
  { id: 1, username: 'qa_user', password: 'Password123' },
  { id: 2, username: 'qa_lead', password: 'Leadpass456' },
];
let tasks = [
  { id: 1, user: 1, title: 'Prepare release notes', due: '2026-12-01', status: 'Open' },
  { id: 2, user: 1, title: 'Review test plan', due: '2026-12-05', status: 'Open' },
  { id: 3, user: 2, title: 'Confidential: salary review', due: '2026-12-10', status: 'Open' },
];
let nextTaskId = 4;

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type, 'X-Powered-By': 'TaskDesk/0.1 Node ' + process.version });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => resolve(data));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    if (p === '/api/login' && req.method === 'POST') {
      const { username, password } = JSON.parse(await readBody(req));
      const user = users.find((u) => u.username === username);
      if (!user) return send(res, 401, { error: 'Username not found' });
      if (user.password !== password) return send(res, 401, { error: 'Wrong password' });
      res.setHeader('Set-Cookie', 'session=' + user.id + '; Path=/');
      return send(res, 200, { token: 'tok-' + user.id, userId: user.id });
    }

    if (p === '/api/register' && req.method === 'POST') {
      const { username, password } = JSON.parse(await readBody(req));
      if (!username || !password || password.length < 3) return send(res, 400, { error: 'Invalid data' });
      const user = { id: users.length + 1, username, password };
      users.push(user);
      return send(res, 201, { id: user.id, username, password });
    }

    if (p === '/api/tasks' && req.method === 'GET') {
      const user = Number(url.searchParams.get('user'));
      return send(res, 200, tasks.filter((t) => t.user === user));
    }

    if (p === '/api/tasks' && req.method === 'POST') {
      const { user, title, due } = JSON.parse(await readBody(req));
      const task = { id: nextTaskId++, user: Number(user), title, due, status: 'Open' };
      tasks.push(task);
      return send(res, 201, task);
    }

    if (p === '/api/tasks/export' && req.method === 'GET') {
      // Planted performance defect: CPU-bound busy wait blocks the whole server for ~1.2 s per call.
      const until = Date.now() + 1200;
      while (Date.now() < until) { /* busy */ }
      const user = Number(url.searchParams.get('user'));
      const rows = tasks.filter((t) => t.user === user).map((t) => [t.id, t.title, t.due, t.status].join(','));
      return send(res, 200, 'id,title,due,status\n' + rows.join('\n'), 'text/csv');
    }

    if (p.startsWith('/api/tasks/') && req.method === 'DELETE') {
      const id = Number(p.split('/').pop());
      tasks = tasks.filter((t) => t.id !== id);
      return send(res, 200, { deleted: id });
    }

    if (p === '/search') {
      const q = url.searchParams.get('q') || '';
      const found = tasks.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()));
      const html = '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Search</title>' +
        '<body style="font-family:Arial;padding:24px"><h1>Results for: ' + q + '</h1><ul>' +
        found.map((t) => '<li>' + t.title + ' (user ' + t.user + ')</li>').join('') +
        '</ul><a href="/tasks.html">Back</a></body>';
      return send(res, 200, html, 'text/html');
    }

    if (p === '/.env') {
      return send(res, 200, 'DB_PASSWORD=demo-not-a-real-secret\nJWT_SECRET=demo-not-a-real-secret\n', 'text/plain');
    }

    const file = path.join(PUBLIC, p === '/' ? 'login.html' : p);
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      return send(res, 404, '<h1>Not found</h1>', 'text/html');
    }
    return send(res, 200, fs.readFileSync(file), 'text/html');
  } catch (err) {
    return send(res, 500, { error: err.message, stack: err.stack });
  }
});

server.listen(PORT, '127.0.0.1', () => console.log('TaskDesk demo running at http://127.0.0.1:' + PORT));
