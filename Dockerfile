FROM node:20

WORKDIR /app

COPY package*.json ./

RUN apt-get install chromium-browser &&\
    npm ci 
    

COPY . .

EXPOSE 3000

CMD ["sh", "-c", "npx prisma generate && npm run dev"]
