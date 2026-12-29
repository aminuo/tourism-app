# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

微信旅游小程序 / H5 应用，基于 uni-app（Vue 3 + Vite）+ uview-plus。

## 常用命令

Node 由 nvm 管理（默认 v18.20.8）。脚本依赖 `UNI_INPUT_DIR=$PWD`，不要省略。

- 启动 H5 开发：`npm run dev:h5`
- 构建 H5：`npm run build:h5`
- 开发微信小程序：`npm run dev:mp-weixin`
- 无自动化测试（`npm test` 未配置）。代码检查工具配置在 `.eslintrc.json` 和 `.prettierrc.js`，但未接入 npm scripts。

## 架构

### 请求层（`api/`）

- 所有接口走 `api/http.js` 默认导出的 `http(url, data, method)`，返回 Promise。
  - `baseUrl` 硬编码在文件顶部（当前指向线上后端 `http://47.99.223.116:8081`）。
  - 自动在 header 带 `token`（取自 `uni.getStorageSync('token')`）。
  - 业务约定：响应 `code === 1 || 200` 视为成功并 resolve `res.data.data`；`code === 401` 清空 `token`/`userInfo` 并跳 `/pages/login/index`（用模块级 `redirecting` 标记防并发重复跳转，成功请求后复位）；其他 code 或非 200 / 网络失败 toast 提示并 reject。
  - 网络失败与非 200 响应最多重试 3 次（`MAX_RETRY`）。
- 按业务域拆分：`api/home/index.js`（banner、景点列表/详情、标签）、`api/login/index.js`（登录/注册/用户信息）、`api/like/index.js`（收藏）。新增接口按此模式放到对应域文件。
- `api/api.js` 为仅被 `pages/line/index.vue` 使用的旧接口；`api/mock.js` 在 `main.js` 中引入，但只 mock 已废弃路径（`api/user/getBanner`），实际不生效。不要模仿这两处，也不要随意删除。

### 页面与路由

- 路由和 tabBar 在 `pages.json` 配置。三个 tab：首页 `pages/home/index`、喜欢 `pages/like/index`、我的 `pages/my/index`；其他为搜索、搜索结果、景点详情、线路、个人信息、登录。
- 页面用 `<script setup>` + Composition API，生命周期从 `@dcloudio/uni-app` 引入（如 `onLoad`、`onPageScroll`）。
- 图标组件优先用 uview-plus 的 `u-icon`/`up-icon`，不要依赖可能缺失的第三方图标组件。

### UI 组件（uview-plus）

- `main.js` 注册 uView 插件；`pages.json` 的 `easycom.custom` 让 `u-*` / `up-*` 自动按 `uni_modules/uview-plus/components/u-$1/u-$1.vue` 解析，无需手动 import。新组件可在通配规则内直接使用。
- 自定义复用组件在 `components/`（`scenicSpot`、`scenicCard`、`categoryTree`），页面私有组件就近放置（如 `pages/home/banners/index.vue`）。
- 全局样式变量在 `uni.scss`；页面样式为与 `.vue` 同级的 `index.scss`。

### 登录态

- `token` 与 `userInfo`（JSON 字符串）存于 `uni.setStorageSync`。
- 登录页 `pages/login/index.vue` 支持账号密码登录/注册（H5 端无微信登录）；`pages/my/index.vue` 保留 `uni.login` 微信登录流程。两处都需保持 token 与 userInfo 的存储结构一致。
- 未登录或 401 时由 `api/http.js` 统一清登录态并跳转登录页。
