/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_STAMPS_REQUIRED: process.env.STAMPS_REQUIRED ?? '8',
  },
}

export default nextConfig
