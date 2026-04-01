# 路由跳转/内容不刷新问题：根因与修复

## 问题现象

- 访问部分 URL 时页面内容与预期不一致，或在同一路由体系下切换后出现“内容未刷新”的体验问题。
- `/auth/login`、`/auth/register` 等路径存在落到同一占位页、且无法正确区分登录/注册的情况。

## 根因

1) 路由参数定义与组件取参不一致  

- 路由层使用了 `/auth/*` 通配符，但页面组件内部按 `:type` 读取参数并根据 type 判断 login/register，导致 type 实际为 undefined，页面逻辑错误。

2) 路由层级下组件复用导致“同 URL 下不刷新”的体感问题  

- 在部分场景下，路由切换会复用同一层级的 React 组件实例（尤其是嵌套路由 + layout 场景），如果子页面依赖 mount 时机初始化状态，可能表现为“内容未刷新”。

## 修复方案

1) 路由表重构：显式登录/注册路径  

- 新增 `/login`、`/register` 作为唯一入口
- `/auth/login`、`/auth/register` 与 `/auth/*` 统一重定向到新入口

2) 强制按 pathname 重新挂载路由树  

- 将 `<Routes>` 增加 `key={location.pathname}`，确保切换路径时子树按路径重建，避免复用导致的状态残留。

3) 统一路由副作用：滚动复位与 pageview  

- 每次 location 变化时：
  - `scrollTo(0,0)` 做 scrollRestoration
  - 设置 `document.title`
  - 上报 `page_view`（gtag 存在时）或触发 `pageview` 事件（自研埋点可监听）

## 当前路由表（摘要）

| Path | Component | 备注 |
| --- | --- | --- |
| `/` | HomePage | 公开 |
| `/planning` | PlanningPage | 公开 |
| `/design` | DesignPage | 公开 |
| `/data-collection` | DataCollectionPage | 公开 |
| `/analysis` | AnalysisPage | 公开 |
| `/learning` | LearningPage | 公开 |
| `/projects` | ProjectsPage | 需要登录 |
| `/projects/:id` | ProjectDetailPage | 需要登录 |
| `/edit/:id` | EditPage | 需要登录 |
| `/settings` | SettingsPage | 需要登录 |
| `/login` | LoginPage | 公开 |
| `/register` | RegisterPage | 公开 |
| `/auth/*` | Navigate → `/login` | 兼容旧链接 |
