ARG NODE_VERSION=26.2.0-alpine3.22
 
FROM node:${NODE_VERSION} AS dev
 
WORKDIR /server
 
COPY ./server/package*.json ./
 
RUN npm install
 
COPY ./server .
 
RUN chown -R node:node /server
 
USER node
 
EXPOSE 8080
 
CMD ["node", "index.js"]