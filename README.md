# Pocket Yen

面向在日留学生的日元记账工具，使用 Next.js App Router、TypeScript、Tailwind CSS 和 Recharts。

## 本地运行

需要 Node.js 22。

```sh
npm ci
npm run dev
```

访问 http://localhost:3000。

```sh
npm run lint
npm run build
```

## GitHub Pages

仓库 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。
推送到 main 后，`.github/workflows/pages.yml` 会检查代码、导出静态页面并部署。
部署结果可在仓库的 Actions 和 Settings → Pages 查看。

工作流通过 GitHub Pages 返回的 base_path 配置仓库子路径，也支持用户主页仓库。
本地验证仓库子路径构建：

```sh
GITHUB_PAGES=true PAGES_BASE_PATH=/pocket-yen npm run build
```

静态网站位于 out/。普通 npm run build 仍支持 Vercel 部署。

## 数据

支出、自定义分类和固定支出保存在当前浏览器的 localStorage 中，不上传到 GitHub。
本地预览与线上网址使用独立的浏览器存储；更换设备或浏览器不会自动同步。
CSV 导出可备份支出记录。清除网站数据会移除该浏览器中保存的数据。
