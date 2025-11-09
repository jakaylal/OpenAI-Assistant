import express from "express";
import bodyParser from "body-parser";
import path from "path";
import OpenAI from "openai";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import { runWorkflow } from "./agent.js";

dotenv.config();

const app = express();
const __dirname = path.resolve();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // store your key in .env
});

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}


const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

let chatHistory = [];


app.get("/", (req, res) => {
  res.render("index", {
    openaiResponse: null,
    error: null,
    chatHistory,
  });
});


app.post("/", upload.single("userFile"), async (req, res) => {
  const userPrompt = req.body.prompt?.trim();
  const uploadedFile = req.file;

  if (!userPrompt && !uploadedFile) {
    return res.render("index", {
      openaiResponse: null,
      error: "Please enter a message or upload a file.",
      chatHistory,
    });
  }

  try {
    let aiResponse = "";
    chatHistory.push({ role: "user", text: userPrompt || "Uploaded a file" });

    if (uploadedFile) {
      aiResponse += `📎 File "${uploadedFile.originalname}" uploaded successfully.\n`;
    }

    
    const agentResult = await runWorkflow({ input_as_text: userPrompt || "" });
    aiResponse += agentResult.output_text || "(No output from agent)";

    
    chatHistory.push({ role: "assistant", text: aiResponse });

    res.render("index", {
      openaiResponse: aiResponse,
      error: null,
      chatHistory,
    });
  } catch (err) {
    console.error("Error fetching AI response:", err);
    res.render("index", {
      openaiResponse: null,
      error: "Error fetching AI response: " + err.message,
      chatHistory,
    });
  }
});


app.post("/clear", (req, res) => {
  chatHistory = [];
  res.redirect("/");
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Our app is running on port 3000"));
