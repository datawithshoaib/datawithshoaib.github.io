export interface SocialLink {
  name: string;
  url: string;
}

export const siteConfig = {
  title: 'Shoaib Akthar',
  tagline: 'Learning AI Engineering in public',
  description: "Shoaib Akthar's public learning log: LeetCode practice since 2022 and courses on the way to AI engineering.",
  // Main website with the blog, projects and portfolio. Leave empty to hide the links.
  mainSiteUrl: '',
  url: 'https://datawithshoaib.github.io',
  avatar: 'https://avatars.githubusercontent.com/u/84625981?v=4',
  author: 'Shoaib Akthar',
  email: 'shoaibakthar.work@gmail.com',
  github: 'https://github.com/datawithshoaib',
  twitter: 'https://twitter.com/datawithshoaib',
  linkedin: 'https://linkedin.com/in/datawithshoaib',
  socialLinks: [
    {
      name: 'LeetCode',
      url: 'https://leetcode.com/u/datawithshoaib/',
    },
    {
      name: 'GitHub',
      url: 'https://github.com/datawithshoaib',
    },
    {
      name: 'X',
      url: 'https://twitter.com/datawithshoaib',
    },
    {
      name: 'LinkedIn',
      url: 'https://linkedin.com/in/datawithshoaib',
    },
    {
      name: 'Email',
      url: 'mailto:shoaibakthar.work@gmail.com',
    },
  ] as SocialLink[],
};
