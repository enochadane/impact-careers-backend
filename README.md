## impact-careers-backend

This is the backend for impact careers application

## Prerequisites

- Docker
- Node.js

## Getting Started

1. Clone the repository:

```
git clone https://github.com/TridentSQA/impact-careers-backend/
```

2. Install Docker

### Install Docker Desktop

- https://www.docker.com/products/docker-desktop/
- Open the terminal and ensure docker is installed properly.

```
docker -v
Docker version 24.0.2, build cb74dfc

docker-compose -v
Docker Compose version v2.18.1
```

- Run the following command to start the Docker containers defined in your docker-compose.yml file:

```
docker-compose up -d
```

3. Install dotenv-cli Globally (if not installed)

4. Prisma Commands

- If you haven't installed dotenv-cli globally yet, you can do so using npm:

```
npm install -g dotenv-cli
```

### Generating Prisma Client

- To generate Prisma Client, use the following command:

```
npm run prisma:generate
```

### Pushing Changes to the Database

- To push changes to your database using the development environment variables defined in your .env file, run:

```
npm run prisma:db:push
```

- To push changes to your test database using the test environment variables defined in your .env.test file, run:

```
npm run prisma:db:push:test
```
