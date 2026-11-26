import mongoose from 'mongoose';
import { env } from '../config/env.js'


console.log(env.db.url);
mongoose.connect(env.db.url);

