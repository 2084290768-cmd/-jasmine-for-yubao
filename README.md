# 像素风 100 天纪念日小屋

这是一个原生静态网页项目，用像素风小屋纪念相伴的第 100 天。无需安装依赖或启动服务，完成配置后双击 `index.html` 即可在浏览器打开。

## 文件结构

```text
100days/
├── index.html
├── style.css
├── script.js
├── config.js
├── README.md
└── assets/
    ├── README.md
    ├── photo1.jpg（可选，自备）
    ├── photo2.jpg（可选，自备）
    └── music.mp3（可选，自备）
```

## 个性化设置

在 `config.js` 修改文字、日期和素材路径。`startDate` 使用 `YYYY-MM-DD` 格式，按访客设备的本地自然日计算，开始日当天显示第 1 天，开始日期在未来时显示 0 天。

- `title` 设置页面标题，`brand` 设置左上角短标题，`roomHint` 设置房间下方提示。
- `dayText` 设置天数文案，保留 `{days}` 作为天数占位符。
- `anniversaryText` 设置第 100 天起显示的祝福。
- `items` 配置 `photo`、`calendar`、`record`、`desk`、`heart` 五个物件。每项可设置 `label`、`title`、`body`、`image`、`imageAlt`。
- `image` 默认留空。相框的 `showPlaceholder` 默认开启，因此没有照片也会显示占位框。可填写 `assets/photo1.jpg` 等相对路径，大小写须与文件名一致。
- `easterEgg.title` 和 `easterEgg.body` 设置彩蛋内容。连续打开爱心 5 次可触发彩蛋。关闭普通弹窗后计数继续，点击其他物件会重置计数。
- `musicPath` 默认是 `assets/music.mp3`。替换文件时保持文件名和格式一致，或同时修改配置路径。

素材缺失时页面仍可显示占位内容。音乐需在点击后才尝试播放，浏览器可能限制自动播放。播放失败时页面会给出友好提示。

## 发布到 GitHub Pages

1. 在 GitHub 网页创建一个仓库。可在创建时初始化 README，让仓库先有一个默认分支。以下步骤使用 `main` 分支。
2. 在仓库 `main` 分支选择 `Add file` → `Upload files`，上传根目录的五个文件和整个 `assets/` 文件夹，再点击 `Commit changes`。
3. 打开 `Settings` → `Pages`，在 `Build and deployment` 的 `Source` 选择 `Deploy from a branch`。
4. 在分支选项中选择 `main` 和 `/(root)`，然后点击 `Save`。
5. 等待部署完成后，从 Pages 设置页打开网站链接。

[GitHub 官方发布源设置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 隐私

公开仓库和网站中不要放个人隐私或私密照片。敏感内容可以只在本地使用，不要上传到公开仓库。
