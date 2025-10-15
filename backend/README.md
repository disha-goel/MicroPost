# microText Backend

TypeScript + Express + Prisma backend targeting Neon Postgres.

## Features
- Users can create messages
- Others can like or dislike messages
- List messages with like/dislike counts

## Prerequisites
- Node.js 18+
- A Neon Postgres database (connection string)

## Setup
1. Copy env file and set your Neon connection string:
   ```sh
   cp .env.example .env
   # then edit .env and set DATABASE_URL
   ```
2. Install dependencies and generate Prisma client:
   ```sh
   npm install
   npm run prisma:generate
   ```
3. Run initial migration:
   ```sh
   npm run prisma:migrate
   ```
4. Start the dev server:
   ```sh
   npm run dev
   ```

Server runs on http://localhost:${PORT:-4000}

## API quick test
- Create user
  ```sh
  curl -X POST http://localhost:4000/api/users \
    -H 'Content-Type: application/json' \
    -d '{"username":"alice"}'
  ```
- Create message
  ```sh
  curl -X POST http://localhost:4000/api/messages \
    -H 'Content-Type: application/json' \
    -d '{"authorId":"<USER_ID>","content":"Hello microText!"}'
  ```
- Like a message
  ```sh
  curl -X POST http://localhost:4000/api/reactions/like \
    -H 'Content-Type: application/json' \
    -d '{"userId":"<USER_ID>","messageId":"<MESSAGE_ID>"}'
  ```
- List messages (with counts)
  ```sh
  curl http://localhost:4000/api/messages
  ```

## Notes
- Unique reaction per (user,message). Posting like/dislike again will switch the reaction type.
- Prisma models are in `prisma/schema.prisma`.
- Source code is under `src/`.