# 学者浅谈 · 相谈梦乡

探讨学问之网站。共谈藏学、人科、天文、地理……文雅、庄严、洁净。

线上地址：https://1010cat.github.io/xuezhe-qiantan/

## 特点

- 五个栏目：藏学 / 人科 / 天文 / 地理 / 随笔；
- 纯静态（GitHub Pages），无广告、无追踪；
- 投稿：填写表单后生成预填的 GitHub Issue，站长审读后编入站点；
- 留言/评论：基于 giscus（GitHub Discussions），每位访客用 GitHub 账号发言；
- 文雅纸质设计：宣纸底色、朱砂印章、宋体正文、楷体引语。

## 本地预览

```bat
cd /d "C:\Users\wolf\Desktop\xuezhe-qiantan"
py -m http.server 8081
```

打开 http://localhost:8081/

## 结构

```
xuezhe-qiantan/
├── index.html          页面骨架（页眉/页脚/view 容器）
├── assets/
│   ├── essays.js       栏目（SS_COLUMNS）与文章（SS_ESSAYS）
│   ├── app.js          路由/渲染/投稿/留言接入
│   ├── styles.css      文雅庄严洁净的主题
│   └── favicon.svg     朱砂印章图标
└── README.md
```

## 发布文章

在 `assets/essays.js` 的 `SS_ESSAYS` 数组添加对象：`{ id, cat, title, author, date, tags, body }`，body 为 HTML（段落用 `<p>`，引用用 `<blockquote>`）。提交到 GitHub 即自动发布。

## 留言（giscus）已开通

- 仓库已启用 Discussions，giscus 应用已安装并授权本仓库；
- 配置在 `assets/app.js` 顶部 `GISCUS` 对象：repo-id `R_kgDOWVa8OA`，分类 Announcements `DIC_kwDOWVa8OM4DNmoJ`；
- 映射用 `og:title`（每篇文章独立评论区，适合 hash 路由 SPA）；脚本动态挂到 `document.head` 注入（innerHTML 内的 script 不会执行）；
- 访客用 GitHub 账号登录即可评论与点赞；站长在仓库 Discussions 页管理评论。
