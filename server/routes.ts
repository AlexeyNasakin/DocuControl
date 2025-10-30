import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import fs from "fs";
import OpenAI from "openai";
import { getUncachableResendClient } from "./lib/resend";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

const uploadDir = path.join(process.cwd(), "uploads", "ABBYY_Passport1");
const ocrResultsDir = path.join(process.cwd(), "uploads", "ABBYY_Passport2");
const finalResultsDir = path.join(process.cwd(), "uploads", "ABBYY_Passport3");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

if (!fs.existsSync(ocrResultsDir)) {
  fs.mkdirSync(ocrResultsDir, { recursive: true });
}

if (!fs.existsSync(finalResultsDir)) {
  fs.mkdirSync(finalResultsDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Only images are allowed (${file.mimetype} provided)`));
    }
  }
});

async function performOCR(imagePath: string, documentId: string): Promise<string> {
  try {
    const stats = fs.statSync(imagePath);
    const fileSizeKB = stats.size / 1024;
    
    console.log(`Starting OCR for ${documentId}, file size: ${fileSizeKB.toFixed(2)} KB`);
    
    if (stats.size < 1000) {
      const message = `File too small for OCR (${fileSizeKB.toFixed(2)} KB). Minimum 1 KB required.`;
      console.warn(message);
      
      const originalFilename = path.basename(imagePath, path.extname(imagePath));
      const textFilePath = path.join(ocrResultsDir, `${originalFilename}.txt`);
      fs.writeFileSync(textFilePath, `[OCR SKIPPED] ${message}`, 'utf-8');
      
      return message;
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    
    const ext = path.extname(imagePath).toLowerCase();
    let mimeType = 'image/jpeg';
    if (ext === '.png') mimeType = 'image/png';
    else if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
    else if (ext === '.gif') mimeType = 'image/gif';
    else if (ext === '.webp') mimeType = 'image/webp';

    console.log(`Sending ${documentId} to OpenAI for OCR (${mimeType})`);

    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    // Using gpt-4.1-mini for OCR as specified in requirements
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Извлеките весь текст из этого документа. Сохраните структуру и форматирование. Верните только извлеченный текст без дополнительных комментариев."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_completion_tokens: 8192
    });

    const extractedText = response.choices[0]?.message?.content || "";
    
    const originalFilename = path.basename(imagePath, path.extname(imagePath));
    const textFilePath = path.join(ocrResultsDir, `${originalFilename}.txt`);
    
    fs.writeFileSync(textFilePath, extractedText, 'utf-8');
    
    console.log(`OCR completed for ${documentId}, saved to ${textFilePath}`);
    
    return extractedText;
  } catch (error: any) {
    const errorMessage = error?.message || 'Unknown error';
    const errorStatus = error?.status || 'N/A';
    console.error(`OCR error for ${documentId} [Status: ${errorStatus}]:`, errorMessage);
    
    const originalFilename = path.basename(imagePath, path.extname(imagePath));
    const textFilePath = path.join(ocrResultsDir, `${originalFilename}.txt`);
    fs.writeFileSync(textFilePath, `[OCR ERROR] ${errorMessage}`, 'utf-8');
    
    throw error;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/upload/:documentId", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const documentId = req.params.documentId;
      
      res.json({
        success: true,
        message: "File uploaded successfully",
        documentId,
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        path: req.file.path
      });

      performOCR(req.file.path, documentId).catch(error => {
        console.error(`Background OCR failed for ${documentId}:`, error);
      });
      
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "File upload failed" });
    }
  });

  app.get("/api/ocr-results", async (_req, res) => {
    try {
      const files = fs.readdirSync(ocrResultsDir);
      const results = files
        .filter(file => file.endsWith('.txt'))
        .map(file => ({
          filename: file,
          basename: path.basename(file, '.txt')
        }));
      
      res.json({ results });
    } catch (error) {
      console.error("Error listing OCR results:", error);
      res.status(500).json({ message: "Failed to list OCR results" });
    }
  });

  app.get("/api/ocr-results/:filename", async (req, res) => {
    try {
      const filename = req.params.filename;
      
      if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
        return res.status(400).json({ message: "Invalid filename" });
      }
      
      const safeFilename = path.basename(filename.endsWith('.txt') ? filename : `${filename}.txt`);
      const textFilePath = path.join(ocrResultsDir, safeFilename);
      
      const resolvedPath = path.resolve(textFilePath);
      const resolvedDir = path.resolve(ocrResultsDir);
      if (!resolvedPath.startsWith(resolvedDir)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      if (!fs.existsSync(textFilePath)) {
        return res.status(404).json({ message: "OCR result not found" });
      }
      
      const content = fs.readFileSync(textFilePath, 'utf-8');
      res.json({ 
        filename: safeFilename,
        content,
        exists: true 
      });
    } catch (error) {
      console.error("Error reading OCR result:", error);
      res.status(500).json({ message: "Failed to read OCR result" });
    }
  });

  app.post("/api/process-pending-files", async (_req, res) => {
    try {
      const uploadedFiles = fs.readdirSync(uploadDir);
      const processedFiles = fs.readdirSync(ocrResultsDir).map(f => path.basename(f, '.txt'));
      
      const pendingFiles = uploadedFiles.filter(file => {
        const baseName = path.basename(file, path.extname(file));
        return !processedFiles.includes(baseName);
      });

      console.log(`Found ${pendingFiles.length} pending files to process`);

      const results = [];
      for (const file of pendingFiles) {
        const filePath = path.join(uploadDir, file);
        try {
          await performOCR(filePath, file);
          results.push({ file, status: 'success' });
          console.log(`Processed: ${file}`);
        } catch (error: any) {
          results.push({ file, status: 'error', error: error.message });
          console.error(`Failed to process ${file}:`, error);
        }
      }

      res.json({ 
        message: `Processed ${results.filter(r => r.status === 'success').length} of ${pendingFiles.length} files`,
        results 
      });
    } catch (error) {
      console.error("Error processing pending files:", error);
      res.status(500).json({ message: "Failed to process pending files" });
    }
  });

  app.post("/api/generate-final-results", async (req, res) => {
    try {
      const { check1result1, check2result1 } = req.body;
      
      const content = `1. Паспорт иностранного гражданина:
   - ${check1result1}
   - ${check2result1}

2. Действующий ВНЖ

3. Проверьте наличие в комплекте:
   - Копии всех документов
   - Фото 3*4`;

      const filename = `verification_results_${Date.now()}.txt`;
      const filePath = path.join(finalResultsDir, filename);
      
      fs.writeFileSync(filePath, content, 'utf-8');
      
      console.log(`Generated final results file: ${filename}`);
      res.json({ 
        message: "Final results generated successfully",
        filename
      });
    } catch (error) {
      console.error("Error generating final results:", error);
      res.status(500).json({ message: "Failed to generate final results" });
    }
  });

  app.get("/api/final-results", async (_req, res) => {
    try {
      const files = fs.existsSync(finalResultsDir) ? fs.readdirSync(finalResultsDir) : [];
      
      if (files.length === 0) {
        return res.status(404).json({ message: "No final results found" });
      }
      
      const latestFile = files.sort().reverse()[0];
      const filePath = path.join(finalResultsDir, latestFile);
      const content = fs.readFileSync(filePath, 'utf-8');
      
      res.json({ 
        filename: latestFile,
        content
      });
    } catch (error) {
      console.error("Error reading final results:", error);
      res.status(500).json({ message: "Failed to read final results" });
    }
  });

  app.post("/api/send-email", async (req, res) => {
    try {
      const { email, content } = req.body;
      
      if (!email || !content) {
        return res.status(400).json({ message: "Email and content are required" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      const { client, fromEmail } = await getUncachableResendClient();
      
      if (!fromEmail) {
        console.error("No from email configured in Resend connection");
        return res.status(500).json({ message: "Email configuration error: no sender email configured" });
      }

      const { data, error } = await client.emails.send({
        from: fromEmail,
        to: [email],
        subject: 'Результаты проверки документов',
        text: content,
      });

      if (error) {
        console.error("Resend error:", error);
        return res.status(400).json({ message: error.message || "Failed to send email" });
      }

      console.log(`Email sent successfully to ${email}, ID: ${data?.id}`);
      res.json({ 
        message: "Email sent successfully",
        emailId: data?.id
      });
    } catch (error) {
      console.error("Error sending email:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to send email";
      res.status(500).json({ message: errorMessage });
    }
  });

  app.delete("/api/clear-data", async (_req, res) => {
    try {
      let deletedFilesCount = 0;
      
      const uploadedFiles = fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir) : [];
      for (const file of uploadedFiles) {
        const filePath = path.join(uploadDir, file);
        if (fs.lstatSync(filePath).isFile()) {
          fs.unlinkSync(filePath);
          deletedFilesCount++;
        }
      }
      
      const ocrFiles = fs.existsSync(ocrResultsDir) ? fs.readdirSync(ocrResultsDir) : [];
      for (const file of ocrFiles) {
        const filePath = path.join(ocrResultsDir, file);
        if (fs.lstatSync(filePath).isFile()) {
          fs.unlinkSync(filePath);
          deletedFilesCount++;
        }
      }
      
      const finalFiles = fs.existsSync(finalResultsDir) ? fs.readdirSync(finalResultsDir) : [];
      for (const file of finalFiles) {
        const filePath = path.join(finalResultsDir, file);
        if (fs.lstatSync(filePath).isFile()) {
          fs.unlinkSync(filePath);
          deletedFilesCount++;
        }
      }
      
      console.log(`Cleared ${deletedFilesCount} files from upload directories`);
      res.json({ 
        message: "All data cleared successfully",
        deletedFiles: deletedFilesCount
      });
    } catch (error) {
      console.error("Error clearing data:", error);
      res.status(500).json({ message: "Failed to clear data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
