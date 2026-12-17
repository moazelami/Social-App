import {FirebaseProvider} from "../../pkg/email/firebase.js";
import fs from 'node:fs';

const firebaseConfig = JSON.parse(fs.readFileSync('D:\\projects\\social-app\\src\\lib\\config\\social-app-7d03e-firebase-adminsdk-fbsvc-54105e7ee5.json',
    { encoding: 'utf8' }));
export const firebaseProvider = new FirebaseProvider(firebaseConfig);