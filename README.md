# 我们的茉莉花海

一个纯 HTML、CSS、JavaScript 与 Canvas 2D 制作的中文纪念小站。无需安装或外部图片、字体，双击 `index.html` 即可在浏览器打开。文案和颜色在 `config.js` 修改，音乐可选。

## 文件结构

- `index.html` 页面结构
- `style.css` 页面样式
- `script.js` 交互与 Canvas 花海
- `config.js` 日期、文案、颜色与音乐配置
- `README.md` 使用和发布说明
- `assets/README.md` 可选音乐说明
- `assets/music.mp3` 可选背景音乐，需自行添加

## 个性化配置

在 `config.js` 中编辑以下项目。

- `startDate` 使用 `YYYY-MM-DD`。按访客设备的本地日期计算，开始当天为第 1 天。
- `pageTitle` 页面标题，`welcomeText` 欢迎文字，`day100Message` 第 100 天起显示的祝福。
- `reasons` 放入想说的理由，不足 100 条时会自动循环使用。
- `memories` 是回忆列表，每条包含 `title` 和 `text`。
- `finalConfession` 最后的告白，`wishPlaceholder` 愿望输入提示，`wishSavedText` 保存后的提示，`hiddenMessage` 隐藏彩蛋文字。
- `musicPath` 音乐相对路径，默认可指向 `assets/music.mp3`。
- `colors.day` 与 `colors.night` 分别设置昼间和夜间主题颜色。

音乐只在访客点击播放后尝试播放。文件缺失时页面会友好提示。将音乐文件放入 `assets` 并确认路径和文件名大小写与配置一致。

## 花径与进度

花海由九片花径组成。点亮 99 朵花后，终极第 100 朵解锁。左上角昼夜图标在短时间内连续点击五次可触发小彩蛋。浏览器会在本地保存进度和愿望。重置进度前会请求确认，并保留已保存的愿望。

## 发布到 GitHub Pages

在 GitHub 仓库的 `main` 分支选择 **Add file → Upload files**，上传根目录五个文件和 `assets/` 文件夹，并提交。更新已有站点时，沿用原仓库、分支和目录路径，即可保留站点网址。

首次启用 Pages 时，选择 **Settings → Pages → Deploy from a branch → main → /(root) → Save**。[GitHub Pages 发布源配置指南](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 隐私与版权

公开仓库和网站请勿上传真实姓名、电话、住址或私密照片。愿望仅保存在访客当前浏览器。音乐、图片和其他素材请使用自己拥有或获准使用的作品。
