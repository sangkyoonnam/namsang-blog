import fs from "fs";
import path from "path";
import TurndownService from "turndown";

const ghostJson = JSON.parse(
  fs.readFileSync(
    "/Users/sangkyoonnam/Downloads/namsang-labs.ghost.2026-03-31-02-43-39.json",
    "utf8"
  )
);

const data = ghostJson.db[0].data;
const posts = data.posts;
const tags = data.tags;
const postsTags = data.posts_tags;

// Build tag lookup
const tagById = {};
for (const t of tags) {
  tagById[t.id] = t.slug;
}

// Build post -> tags mapping
const postTagMap = {};
for (const pt of postsTags) {
  if (!postTagMap[pt.post_id]) postTagMap[pt.post_id] = [];
  postTagMap[pt.post_id].push(tagById[pt.tag_id]);
}

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});

// Handle <pre><code> blocks properly
turndown.addRule("fencedCodeBlock", {
  filter: (node) => {
    return (
      node.nodeName === "PRE" &&
      node.firstChild &&
      node.firstChild.nodeName === "CODE"
    );
  },
  replacement: (_content, node) => {
    const code = node.firstChild;
    const lang = code.className
      ? code.className.replace("language-", "")
      : "";
    const text = code.textContent;
    return `\n\`\`\`${lang}\n${text}\n\`\`\`\n`;
  },
});

// Handle figure/figcaption (Ghost bookmark cards, images with captions)
turndown.addRule("figure", {
  filter: "figure",
  replacement: (content, node) => {
    const img = node.querySelector("img");
    const figcaption = node.querySelector("figcaption");
    if (img) {
      const alt = figcaption ? figcaption.textContent : img.alt || "";
      const src = img.getAttribute("src") || "";
      return `\n![${alt}](${src})\n`;
    }
    return content;
  },
});

const outputDir = path.resolve("src/data/blog");

const published = posts.filter(
  (p) => p.status === "published" && p.type === "post"
);

console.log(`Converting ${published.length} published posts...`);

for (const post of published) {
  const postTags = postTagMap[post.id] || ["others"];
  const description =
    post.custom_excerpt || post.meta_description || post.plaintext?.slice(0, 150) || "";

  const pubDate = new Date(post.published_at).toISOString();

  const frontmatter = `---
title: "${post.title.replace(/"/g, '\\"')}"
slug: "${post.slug}"
pubDatetime: ${pubDate}
description: "${description.replace(/"/g, '\\"').replace(/\n/g, " ")}"
tags:
${postTags.map((t) => `  - ${t}`).join("\n")}
draft: false
---`;

  let markdown = "";
  if (post.html) {
    markdown = turndown.turndown(post.html);
  }

  // Replace Ghost image URLs with local paths
  markdown = markdown.replace(
    /__GHOST_URL__\/content\/images\/size\/w\d+\//g,
    "../../assets/images/blog/"
  );
  markdown = markdown.replace(
    /__GHOST_URL__\/content\/images\//g,
    "../../assets/images/blog/"
  );

  const filename = `${post.slug}.md`;
  const filePath = path.join(outputDir, filename);
  fs.writeFileSync(filePath, `${frontmatter}\n\n${markdown}\n`);
  console.log(`  ✓ ${filename} (${postTags.join(", ")})`);
}

console.log("\nDone!");
