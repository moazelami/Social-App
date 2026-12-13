import "reflect-metadata";
import "./lib/DI/container.js";
import express from 'express';
import  router  from './route.js';
import cookieParser from 'cookie-parser';

export function createApp() {
  
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api' , router);

  return app;
}