export const SITE = {
  website: "https://sangkyoonnam.github.io/namsang-blog/",
  author: "Sangkyoon Nam",
  profile: "https://www.linkedin.com/in/sangkyoonnam/",
  desc: "Staff Engineer · AI Product Builder | 시스템과 사람을 연결하는 기술 블로그",
  title: "namsang blog",
  ogImage: "astropaper-og.jpg",
  lightAndDarkMode: true,
  postPerIndex: 5,
  postPerPage: 10,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showBackButton: true,
  editPost: {
    enabled: true,
    text: "Suggest Changes",
    url: "https://github.com/sangkyoonnam/namsang-blog/edit/main/",
  },
  dynamicOgImage: true,
  dir: "ltr",
  lang: "ko",
  timezone: "Asia/Seoul",
} as const;
