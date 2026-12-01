/** @type {import('next').NextConfig} */
const BACKEND = process.env.BACKEND_URL || "http://52.63.156.119:8080"

const nextConfig = {
  output: "standalone",
  compiler: {
    styledComponents: {
      ssr: true,
      pure: true,
    },
  },
  async rewrites() {
    return [
      {
        source: "/map/search-location",
        has: [
          { type: "query", key: "query", value: "(?<query>.*)" },
          { type: "query", key: "page", value: "(?<page>.*)" },
        ],
        destination: `${process.env.NEXT_PUBLIC_API_KAKAO_URL || "https://dapi.kakao.com"}/v2/local/search/address.json?analyze_type=exact&query=:query&page=:page`,
      },
      {
        source: "/map/search-category",
        has: [
          { type: "query", key: "category_group_code", value: "(?<category_group_code>.*)" },
          { type: "query", key: "rect", value: "(?<rect>.*)" },
          { type: "query", key: "page", value: "(?<page>.*)" },
          { type: "query", key: "size", value: "(?<size>.*)" },
        ],
        destination: `${process.env.NEXT_PUBLIC_API_KAKAO_URL || "https://dapi.kakao.com"}/v2/local/search/category.json?category_group_code=:category_group_code&rect=:rect&page=:page&size=:size`,
      },

      //백엔드(EC2) 프록시
      { source: "/api/:path*", destination: `${BACKEND}/:path*`},
      { source: "/oauth2/authorization/:path*", destination: `${BACKEND}/oauth2/authorization/:path*` },
      { source: "/login/oauth2/code/:path*", destination: `${BACKEND}/login/oauth2/code/:path*` },
    ]
  },
}

module.exports = nextConfig