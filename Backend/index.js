import express from 'express';
import { createServer } from 'node:http';
import cors from 'cors';
import { status } from "http-status";

import 'dotenv/config'

import { connectToSocket } from './app/controllers/socketManager.js';
import initdb from './app/dbinit/dbinit.js'
import usersRoutes from './app/routes/users.routes.js'


const app = express();
const server = createServer(app)
const io = connectToSocket(server)

app.set("port", (process.env.PORT))

app.use(cors({
    origin: process.env.FRONTEND_ORIGIN,
    methods: ["GET", "POST"],
    credentials: true
}));

app.use(express.json({limit: "40kb"}))
app.use(express.urlencoded({limit: "40kb", extended: true}))

app.use('/api/users', usersRoutes)

initdb()
  .then(() => {
    server.listen(app.get("port"), () => {
      console.log(`  App listening on port ${app.get("port")}`)
    })
  })
  .catch((err) => {
    console.error('Failed to initialize DB, server not started', err);
    process.exit(1);
  })
