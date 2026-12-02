import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 站点为纯静态内容 + 客户端计算，无外部图片/字体依赖，保持最小攻击面
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
