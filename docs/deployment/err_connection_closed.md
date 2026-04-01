# ERR_CONNECTION_CLOSED 排查与修复报告（research-compass-weld.vercel.app）

## 现象

- 浏览器访问站点时出现 net::ERR_CONNECTION_CLOSED（常见于 DevTools Network/Console 中的请求失败提示）
- curl 直接请求相关接口/资源时表现正常

## 根因

- 前端代码在浏览器端直接请求第三方 LLM 接口（DeepSeek/OpenAI），并携带 Authorization 头。
- 该模式在浏览器环境会受到 CORS/预检请求、网络策略以及第三方网关对浏览器请求头的差异化处理影响，进而出现浏览器侧连接被关闭或请求失败；同时会把密钥暴露在客户端构建产物中。

受影响代码（已修复）：

- src/services/aiService.ts
- src/services/literatureService.ts
- src/components/editor/WritePanel.tsx

## 修复内容

### 1) 将 LLM 调用迁移到服务端（Vercel Serverless Function）

- 新增 /api/llm（Node Serverless Function）：由服务端从环境变量读取 DEEPSEEK_API_KEY / OPENAI_API_KEY，并代替浏览器去请求第三方 LLM。
- 客户端统一改为调用同源 /api/llm，消除浏览器直连第三方导致的 CORS/连接关闭问题，同时避免密钥泄露。

相关文件：

- api/llm.ts
- src/services/aiService.ts
- src/services/literatureService.ts
- src/components/editor/WritePanel.tsx

### 2) 环境变量与密钥治理

- 移除仓库中的 .env（避免密钥进入版本库历史）
- 增加 .env.example 作为配置模板
- .gitignore 增加 .env

相关文件：

- .gitignore
- .env.example

### 3) Vercel Headers（CORS/预检）

- vercel.json 增加全局 headers（Access-Control-Allow-*）
- 保留 SPA fallback rewrite 到 /index.html

相关文件：

- vercel.json

### 4) Bundle 体积与拆包优化

目标：降低首屏 JS 与单 chunk 体积，减少浏览器端加载压力与潜在的边缘网络异常。

措施：

- React Router 路由页面懒加载（React.lazy + Suspense）
- 将 mammoth/xlsx/pdfjs-dist 相关依赖改为按需动态加载
- Vite manualChunks 对重依赖做 vendor 拆分
- 增加构建分析脚本与产物 dist/bundle-stats.html

相关文件：

- src/App.tsx
- src/utils/fileParser.ts
- src/components/editor/WritePanel.tsx
- src/components/editor/Editor.tsx
- src/components/analysis/steps/QualitativeAnalysisStep.tsx
- vite.config.ts
- package.json

## 构建体积对比（本地）

修复前（单 bundle）：

- dist/assets/index-*.js ≈ 2.4 MB（gzip ≈ 644 KB）

修复后（拆分后，示例一次构建输出）：

- dist/assets/vendor-*.js ≈ 721 KB（gzip ≈ 203 KB）
- dist/assets/index-*.js ≈ 29 KB（gzip ≈ 11 KB）
- dist/assets/AnalysisPage-*.js ≈ 314 KB（gzip ≈ 50 KB）
- dist/assets/xlsx-*.js ≈ 430 KB（gzip ≈ 143 KB）
- dist/assets/pdf-*.js ≈ 448 KB（gzip ≈ 132 KB）
- dist/assets/pdf.worker-*.mjs ≈ 2.1 MB（PDF 功能用到时才会触发加载；线上通常会 gzip/brotli）

## 验证清单

### Vercel 控制台（需要人工确认）

- Framework Preset：Vite
- Build Command：npm run build
- Output Directory：dist
- Install Command：默认（npm ci / npm install，保持与 lockfile 一致）
- Environment Variables（Production）：
  - VITE_SUPABASE_URL
  - VITE_SUPABASE_ANON_KEY
  - DEEPSEEK_API_KEY（或 OPENAI_API_KEY）
  - 可选：LLM_PROVIDER=deepseek|openai
  - 可选：LLM_PROXY_REQUIRE_AUTH=true（如需要限制未登录用户调用）
- Domains/SSL：证书状态 Ready

### 浏览器端验证（需要人工确认）

- DevTools → Network：
  - /api/llm 返回 200
  - Response headers 含 Access-Control-Allow-*，且无 multiple values 冲突
- 无痕窗口访问：
  - 首次打开无 ERR_CONNECTION_CLOSED
  - 页面导航/登录/关键功能可用

### E2E

- Playwright：npm run test:e2e

## 交付说明

- 未创建 git commit（需要显式授权后才会提交）
