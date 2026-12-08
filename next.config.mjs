/** @type {import('next').NextConfig} */
const pagesBuild = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  ...(pagesBuild ? { output: "export" } : {}),
  basePath: pagesBuild ? process.env.PAGES_BASE_PATH || "" : "",
  trailingSlash: true
};

export default nextConfig;
