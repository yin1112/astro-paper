# 个人博客

站点预期地址：<https://yin1112.github.io/astro-paper/>。基于 [AstroPaper 7.2.1](https://github.com/satnaing/astro-paper/tree/217c4e3362aa481951a6e1cc8ebde4a468f1074c)，保留原 MIT 许可。

## 本地运行

在仓库根目录使用 `.nvmrc` 指定的 Node.js 版本：

```sh
nvm install
nvm use
npm install -g npm@10.9.9
npm ci
npm run build
npm run dev
```

访问终端显示的 `/astro-paper/` 地址。开发模式下修改文章会刷新页面；搜索索引在 `npm run build` 时更新。用 `npm run preview` 查看生产构建。

## 写作

在 `src/data/blog/` 新建 Markdown 文件，建议用小写英文和连字符命名，例如 `first-note.md`：

```md
---
title: 我的第一篇笔记
description: 一句话介绍正文。
pubDatetime: 2026-01-01
tags: [笔记, 技术]
draft: true
---

这里写正文。
```

换成实际日期，日期不要加引号。准备发布时将 `draft` 改为 `false`。未来日期文章要到对应上海日期重新构建后才可见，没有定时任务。文章图片可放在 Markdown 同目录，用 `![说明](./image.jpg)` 引用。

**草稿不等于保密。** 开发模式可预览草稿，生产站点不生成草稿页面，但提交后仓库读者可见源码。私人内容放在忽略的 `private-drafts/`，不要把私人附件放入 `public/`。

`astro-paper.config.ts` 设置站名、简介和默认地址；`src/content/pages/about.md` 编辑关于页；`src/data/blog/hello.md` 是可替换的开篇文章。

## 首次发布与更新

1. 检查仓库可见性、Pages 套餐和公开范围。私有仓库也可能发布公开站点。
2. 在 [Settings → Pages](https://github.com/yin1112/astro-paper/settings/pages) 把 **Source** 设为 **GitHub Actions**。如果空仓库尚不能设置，先提交首个分支，配置后在 Actions 重新运行。
3. 将审核后的改动合入 `main`。打开 [Actions](https://github.com/yin1112/astro-paper/actions) 查看 **Blog** 工作流。拉取请求仅检查，推送到 `main` 或在 `main` 手动运行才会部署。
4. 打开部署记录中的网址，检查新文章、中文搜索与 RSS。后续可在 GitHub 网页编辑文章，或在本地 `main` 上执行：

```sh
npm run lint
npm test
npm run build
git add -- src/data/blog/first-note.md
git commit -m "发布第一篇笔记"
git push origin main
```

迁移域名或仓库时在 Settings → Secrets and variables → Actions → Variables 设置 `SITE_URL` 为含末尾斜杠的完整站点地址，例如 `https://blog.example.com/`，并同步修改主题默认地址。自定义域名还需配置 Pages 和 DNS。

检查或构建失败不会进入部署。查看失败步骤日志，检查元数据和依赖锁；部署失败检查 Pages 来源、环境限制与权限。要撤销已发布的普通提交，在最新 `main` 执行 `git revert <提交哈希>`，再推送或通过 PR 合入，保留历史。
