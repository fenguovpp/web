#!/usr/bin/env bash
set -euo pipefail

# 将纯静态公开文件整理到干净的 dist/ 目录，避免误上传 .git / 平台配置文件
rm -rf dist
mkdir -p dist

cp public/index.html public/course.html public/robots.txt public/sitemap.xml public/_headers dist/
cp -R public/img public/js dist/
find dist -name '.DS_Store' -delete

# 支持传入参数，例如：./deploy-cf.sh --dry-run
cf deploy dist "$@"
