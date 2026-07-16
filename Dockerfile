# Old base image on purpose: exercises the container-image SBOM path and yields
# OS-package CVEs. Do not bump — this is a scan target.
FROM node:14-buster

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install --production || true
COPY . .

# Secret baked into an ENV — flagged by image + config scanning (fake value).
ENV API_TOKEN="tok_test_5f4dcc3b5aa765d61d8327deb882cf99_FAKE"

EXPOSE 3000
CMD ["node", "src/server.js"]
