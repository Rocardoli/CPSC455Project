ARG NODE_VERSION=26.2.0-alpine3.22
 
FROM node:${NODE_VERSION} AS dev
 
WORKDIR /frontend
 
COPY ./frontend/package*.json ./
 
RUN npm install
 
COPY ./frontend .
 
RUN chown -R node:node /frontend
 
USER node
 
EXPOSE 5173
 
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]