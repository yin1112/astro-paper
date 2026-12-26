import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://yin1112.github.io/astro-paper/",
    title: "个人博客",
    description: "记录技术实践、阅读笔记和生活里的小发现。",
    author: "yin1112",
    lang: "zh-CN",
    timezone: "Asia/Shanghai",
    ogImage: "default-og.png",
  },
  features: { search: "pagefind" },
});
