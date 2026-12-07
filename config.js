// 用 UTF-8 保存。修改引号内的中文和路径，保留字段名及逗号。
window.ROOM_CONFIG = {
  // 改成在一起的日期，格式 YYYY-MM-DD。当天计为第 1 天。
  startDate: "2025-01-01",
  title: "我们的 100 天小屋",
  brand: "我们的纪念日",
  dayText: "我们在一起的第 {days} 天", // 保留 {days}，页面会填入天数。
  anniversaryText: "100 天快乐 ♡",
  roomHint: "点一点房间里的物件，打开我们的回忆。",

  // label 是按钮名，title 和 body 是弹窗内容。正文可用 \n 换行。
  // image 留空表示暂无图片。添加素材后可填写 "assets/photo1.jpg"。
  // imageAlt 描述图片。showPlaceholder 为 true 时，没有图片也显示占位框。
  items: {
    photo: {
      label: "相框",
      title: "我们的第一张合照",
      body: "这里留给我们的第一张合照。还可以写下那天的天气，以及按下快门前说过的话。",
      image: "",
      imageAlt: "我们的第一张合照",
      showPlaceholder: true,
    },
    calendar: {
      label: "日历",
      title: "100 天纪念日",
      body: "在日历上圈出一个小小的日子，把这 100 天里喜欢的瞬间都收进来。",
      image: "",
      imageAlt: "纪念日回忆照片",
    },
    record: {
      label: "唱片机",
      title: "我们的歌单",
      body: "这里可以写下想一起听的一首歌，或是留一句想跟你说的话。",
      image: "",
      imageAlt: "歌单封面",
    },
    desk: {
      label: "书桌",
      title: "第一次聊天",
      body: "把第一次聊天或第一次约会的小细节写在这里。比如那句开场白，或回家路上偷偷笑的原因。",
      image: "",
      imageAlt: "第一次约会的回忆",
    },
    heart: {
      label: "爱心",
      title: "今天也很喜欢你",
      body: "留一张小纸条给你。和你一起度过的平常一天，也值得被好好记住。",
      image: "",
      imageAlt: "爱心卡片",
    },
  },

  // 在未打开其他物件的情况下，第 5 次打开爱心触发。
  easterEgg: {
    title: "给你的一封信",
    body: "第 100 天只是开始，我想和你有很多很多个 100 天。",
  },

  // 把音乐放进 assets/，文件名大小写需一致。留空可以停用音乐。
  musicPath: "assets/music.mp3",
};
