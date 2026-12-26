import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { gunzipSync } from "node:zlib";

const cwd = mkdtempSync(join(tmpdir(), "blog-test-"));
const site = new URL("https://example.github.io/personal-blog/");
const read = file => readFileSync(join(cwd, file), "utf8");
const build = () =>
  spawnSync("npm", ["run", "build"], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, SITE_URL: site.href },
  });
const dir = join(cwd, "src/data/blog/check");
const post = `---
title: 中文测试文章
description: 测试摘要
pubDatetime: 2020-01-01
tags: [中文标签]
---
检索正文`;
try {
  for (const file of [
    "src",
    "public",
    "package.json",
    "astro.config.ts",
    "astro-paper.config.ts",
    "tsconfig.json",
    "copy-pagefind.mjs",
  ]) {
    cpSync(file, join(cwd, file), {
      recursive: true,
      filter: path => !["src/data/blog", "public/pagefind"].includes(path),
    });
  }
  cpSync("node_modules", join(cwd, "node_modules"), {
    recursive: true,
    verbatimSymlinks: true,
  });
  mkdirSync(dir, { recursive: true });
  mkdirSync(join(cwd, "public/pagefind"), { recursive: true });
  writeFileSync(join(cwd, "public/pagefind/old.html"), "仅草稿标签");
  writeFileSync(`${dir}/visible.md`, post);
  writeFileSync(
    `${dir}/hidden.md`,
    post
      .replace("title:", "draft: true\ntitle:")
      .replace("中文标签", "仅草稿标签")
      .replace("检索正文", "不可检索正文")
  );
  const result = build();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(read("dist/index.html"), /中文测试文章/);
  assert.ok(
    read("dist/index.html").includes(`rel="canonical" href="${site.href}"`)
  );
  assert.ok(read("dist/rss.xml").includes(`${site.href}posts/check/visible/`));
  assert.ok(
    read("dist/sitemap-0.xml").includes(`${site.href}posts/check/visible/`)
  );
  assert.ok(read("dist/robots.txt").includes(`${site.href}sitemap-index.xml`));
  assert.ok(
    read("dist/search/index.html").includes(
      `data-bundle-path="${site.pathname}pagefind/"`
    )
  );
  assert.ok(read("dist/pagefind/pagefind.js").length);
  assert.match(read("dist/posts/index.html"), /中文测试文章/);
  assert.match(read("dist/rss.xml"), /中文测试文章/);
  assert.match(read("dist/tags/中文标签/index.html"), /中文测试文章/);
  let indexed = false;
  for (const file of readdirSync(join(cwd, "dist"), { recursive: true })) {
    if (!/\.(html|xml|pf_fragment)$/.test(file)) continue;
    const text = file.endsWith(".pf_fragment")
      ? gunzipSync(readFileSync(join(cwd, "dist", file)))
          .toString()
          .replaceAll("\u200b", "")
      : read(`dist/${file}`);
    if (file.endsWith(".pf_fragment") && text.includes("检索正文"))
      indexed = true;
    assert.doesNotMatch(text, /仅草稿标签|不可检索正文|\/hidden\//, file);
    if (file.endsWith(".html")) {
      for (const [, path] of text.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
        assert.ok(
          path.startsWith(site.pathname) &&
            !path.startsWith("/personal-blog/personal-blog/"),
          `${file}: ${path}`
        );
      }
    }
  }
  assert.ok(indexed);
  writeFileSync(`${dir}/invalid.md`, post.replace("title: 中文测试文章", ""));
  const bad = build();
  assert.notEqual(bad.status, 0);
  assert.match(bad.stdout + bad.stderr, /title/);
  process.stdout.write(
    "PASS: posts, tags, RSS, drafts, search index, invalid metadata\n"
  );
} finally {
  rmSync(cwd, { recursive: true });
}
