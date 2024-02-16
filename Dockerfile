FROM node:20

WORKDIR /app

COPY package*.json ./

COPY prisma ./

RUN npm i

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
