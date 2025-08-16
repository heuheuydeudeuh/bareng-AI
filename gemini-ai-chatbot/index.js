// import dependencies yang kita butuhkan di file ini
// CommonJS --> const genai = require("@google/genai");
// const { GoogleGenAI } = genai;
import { GoogleGenAI } from "@google/genai"; // ESModule (ESM)
import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";

const { PORT } = process.env;

// init Express-nya
const app = express();

// tambahkan middleware-nya ke dalam app
app.use(cors()); // CORS: Cross-Origin Resource Sharing
app.use(express.json()); // membolehkan request dengan Content-Type: application/json
app.use(express.static('public'));

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({}); // instantiate sebuah class menjadi sebuah instance object di variable `ai`

// tambahkan route handler
// request untuk POST /chat
// http://localhost:3000/chat --> POST
// JSON body: { prompt: "" }
app.post('/chat', async (req, res) => {
  // guard clause (satpam)
  if (!req.body) {
    // lempar 400
    return res.status(400).send("No request body");
  }

  const { messages } = req.body;
  // messages: { role: 'user' | 'model', content: string }[]

  // kasih satpam lagi buat periksa isi prompt-nya
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).send(
      "No message inputted or wrong role, please try again"
    );
  }

  // Array mapping
  // looping untuk mengubah (mapping) dari satu object/tipe ke tipe/object lain
  const contents = messages.map(message => {
    return {
      role: message.role,
      parts: [
        { text: message.content }
      ]
    }
  })

  try {
    const aiResponse = await ai.models.generateContent({
      config: {
        systemInstruction: {
          parts: [
            { text: "Kamu adalah seorang programmer yang ahli dan memperhatikan aspek keamanan dan efisiensi coding" }
          ]
        }
      },
      model: "gemini-2.5-flash-lite",
      contents // shorthand dari "contents: contents"
    })

    return res.status(200).json({
      response: aiResponse.text
    });
  } catch (e) {
    return res.status(500).send(e.message);
  }
});

// membuat app-nya "mendengar" port [PORT]
app.listen(PORT, () => {
  console.log("We hear you " + PORT);
});