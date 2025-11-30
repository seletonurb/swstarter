### Stage 1 - client build ###
FROM node:22-alpine as build-client-deps
ARG GENERATE_SOURCEMAP=false
WORKDIR /usr/src/client
COPY ["./client/package.json", "./client/yarn.lock", "./"]
RUN yarn install --silent
COPY ./client .
RUN yarn build
RUN rm -f .env

### Stage 2 - server build ###
FROM node:22-alpine as build-srv
WORKDIR /usr/src/server
COPY ["./server/package.json", "./server/yarn.lock", "./"]
RUN yarn install --production=false --frozen-lockfile
COPY ./server .
RUN yarn build

### Stage 3 - server install ###
FROM node:22-alpine as installer-srv
WORKDIR /usr/src/server
COPY ["./server/package.json", "./server/yarn.lock", "./"]
RUN yarn install --production=true --frozen-lockfile
COPY ./server .
COPY --from=build-srv /usr/src/server/dist ./dist

### Stage 4 - copy all files ###
FROM node:22-alpine as production
WORKDIR /usr/src
COPY --from=build-client-deps /usr/src/client/dist ./client/build
COPY --from=installer-srv /usr/src/server ./server
WORKDIR /usr/src/server
EXPOSE 8080
CMD ["yarn", "start"]
