import { createServer } from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app.js';
import { connectDB } from './src/config/db.js';
import { env } from './src/config/env.js';
import { init } from './src/sockets/index.js';

async function startServer() {
  await connectDB();

  const server = createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: env.clientUrls,
      methods: ['GET', 'POST']
    }
  });
  init(io);

  server.listen(env.port, () => {
    console.log(`Sahulat API listening on port ${env.port}.`);
  });
}

startServer().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exit(1);
});
