FROM node:18-alpine3.17

WORKDIR /app

COPY package*.json ./

COPY prisma ./prisma/ 

RUN npm i

RUN npx prisma generate

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
