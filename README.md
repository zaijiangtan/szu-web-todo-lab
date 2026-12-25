# Todo 多页面综合应用（V5.0）

深圳大学《基于Web的编程》— JS 综合实验（W10—W15）演进仓库。

## 核心能力
- **W10**：工程边界（`.env.example` 不存密钥、Vite 开发代理、ESLint 9、标题空白校验）
- **W11**：React 18 声明式 UI 与组件拆分（`TodoInput` / `TodoList` / `TodoItem`）
- **W12**：状态提升、函数式更新（`setTodos(prev => ...)`）与安全 `localStorage` 持久化
- **W13（V4.0）**：`react-router-dom` 多页面路由（`/`、`/archive`、`/todos/:id`、`*`）与动态参数校验
- **W14**：自定义 Hook（`useLocalTodos`）复用边界、`React.memo` / `useCallback` / `useMemo`
- **W15（V5.0）**：`ApiError` 四类错误分层（`network` / `http` / `business` / `data`）、`AbortController` 竞态与超时取消、SPA History Fallback（`vercel.json` / `public/_redirects` / `nginx.conf.example` / GitHub Pages）

## 常用命令
```bash
npm install
npm run lint
npm run typecheck
npm run build
```

## 本地联调 Mock API
```bash
node scripts/mock-server.mjs
npm run dev
```

## 在线部署
- 仓库地址：`https://github.com/zaijiangtan/szu-web-todo-lab`
- GitHub Pages：`https://zaijiangtan.github.io/szu-web-todo-lab/`
