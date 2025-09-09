FROM node:20-alpine


WORKDIR /app


COPY package.json yarn.lock* ./
RUN corepack enable && yarn install --frozen-lockfile --production=false


COPY . .
RUN yarn build


ENV NODE_ENV=production
ENV DB_FILE=/data/randtable.db


VOLUME ["/data"]


EXPOSE 3000
CMD ["node","dist/index.js"]