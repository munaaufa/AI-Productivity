import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';
import express from 'express'
import multer from 'multer'

const app = express();
const upload = multer();
const port = 3000
const apikey = process.env.GEMINI_API_KEY
const model = 'gemini-3.5-flash-lite'
//console.log(apikey);

const ai = new GoogleGenAI({
 apikey,
});

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})