# Penny Pocket

日常生活记账工具。默认日语，支持中文、English 切换，可自定义分类与支付方式、多币种记账、在线汇率换算及月度固定支出。使用 Next.js App Router、TypeScript、Tailwind CSS 和 Recharts。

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

旧记录没有 currency 字段时按 JPY 处理。切换基准币种不会修改历史原始金额。
汇率由 ExchangeRate-API 的免密钥开放接口提供，每日更新一次，显示供应商更新时间。
断网时使用缓存；没有所需汇率时不合并不同币种，以避免错误统计。汇率属于参考牌价，并非逐秒交易报价。
