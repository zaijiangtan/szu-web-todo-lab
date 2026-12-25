import http from 'node:http';
import { URL } from 'node:url';

const PORT = 3001;
let todos = [
  {
    id: 'todo-1',
    title: '完成 W13 路由与参数校验',
    description: '支持 /、/archive、/todos/:id 与 404 回退',
    completed: true,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'todo-2',
    title: '验证 V5.0 四类错误处理与取消逻辑',
    description: '测试 network / http / business / data 错误与 AbortController',
    completed: false,
    createdAt: '2026-12-15T10:30:00.000Z',
  },
];

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const mode = url.searchParams.get('mode');
  const delayMs = Number(url.searchParams.get('delay') || '0');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, Math.min(delayMs, 10000)));
  }

  if (url.pathname === '/todos' && req.method === 'GET') {
    if (mode === 'http500') {
      return sendJson(res, 500, { code: 500, message: '模拟服务端内部错误' });
    }
    if (mode === 'bizerr') {
      return sendJson(res, 200, { code: 4001, message: '模拟业务拒绝：无权访问列表' });
    }
    if (mode === 'badjson') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end('{invalid-json');
      return;
    }
    if (mode === 'baddata') {
      return sendJson(res, 200, {
        code: 0,
        data: [{ id: 123, title: '', completed: 'yes' }],
      });
    }
    return sendJson(res, 200, { code: 0, data: todos });
  }

  if (url.pathname === '/todos' && req.method === 'POST') {
    const body = await readBody(req);
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) {
      return sendJson(res, 200, { code: 4002, message: '标题不能为空' });
    }
    const next = {
      id: `todo-${Date.now()}`,
      title,
      description: typeof body.description === 'string' ? body.description.trim() : '',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    todos = [next, ...todos];
    return sendJson(res, 201, { code: 0, data: next });
  }

  const match = url.pathname.match(/^\/todos\/([^/]+)$/);
  if (match && req.method === 'PATCH') {
    const id = decodeURIComponent(match[1]);
    const body = await readBody(req);
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) {
      return sendJson(res, 200, { code: 4004, message: `任务 ${id} 不存在` });
    }
    todos[idx] = { ...todos[idx], completed: Boolean(body.completed) };
    return sendJson(res, 200, { code: 0, data: todos[idx] });
  }

  if (match && req.method === 'DELETE') {
    const id = decodeURIComponent(match[1]);
    todos = todos.filter((t) => t.id !== id);
    return sendJson(res, 200, { code: 0, data: null });
  }

  sendJson(res, 404, { code: 404, message: 'Not Found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock API listening at http://127.0.0.1:${PORT}`);
});
