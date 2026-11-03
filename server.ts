/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Express Full-Stack Server for Al-Taher LMS
 * Mounts Vite dev middleware on port 3000,
 * and provides server-side Gemini AI Tutor API and database endpoints.
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Shared Gemini AI Client (Server-side only with User-Agent header)
let geminiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    school: 'مدرسة الطاهر التعليمية',
    ai_available: !!geminiClient,
    timestamp: new Date().toISOString(),
  });
});

// Download / inspect full Supabase 31-table SQL schema
app.get('/api/schema', (req, res) => {
  try {
    const schemaPath = path.resolve(__dirname, 'src/lib/supabase-schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(sql);
    } else {
      res.status(404).json({ error: 'Schema file not found' });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Safe Educational AI Tutor API
app.post('/api/ai-tutor', async (req, res) => {
  try {
    const { message, gradeLevel, subjectName, studentName } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'الرجاء إرسال سؤال أو رسالة صالحة.' });
    }

    if (!geminiClient) {
      // Graceful offline pedagogy response if API key is not yet configured in Secrets
      return res.json({
        reply: `أهلاً بك يا بطل! أنا "رفيق الطاهر" المساعد التعليمي الذكي لمدرسة الطاهر التعليمية. 
سؤالك ممتاز: "${message.slice(0, 80)}...".
لحل مثل هذه المسائل خطوة بخطوة:
1. اقرأ المعطيات بعناية وحدد المطلوب.
2. استخدم القواعد التي تعلمتها في الحصة.
3. تحقق من إجابتك بالخطوات العكسية.
(ملاحظة تقنية: واجهة الذكاء الاصطناعي جاهزة، وسيتم تفعيل الإجابات الديناميكية فور ربط مفتاح API في لوحة الإعدادات).`,
      });
    }

    const systemInstruction = `
أنت "رفيق الطاهر" - المساعد الذكي التعليمي لمدرسة الطاهر التعليمية.
أنت تخاطب طالباً في مدرسة الطاهر (الصفوف من الأول حتى التاسع).
بيانات الطالب الحالية:
- اسم الطالب: ${studentName || 'البطل المجتهد'}
- المرحلة والصف: ${gradeLevel || 'المرحلة الأساسية'}
- المادة الدراسية: ${subjectName || 'عام'}

التعليمات والقواعد الصارمة:
1. استخدم لغة عربية فصحى مبسطة، دافئة، مشجعة، وودودة تلائم عمر الطالب.
2. لا تعطِ الحل النهائي الجاهز مباشرة في المسائل الحسابية، بل اشرح الفكرة وساعد الطالب خطوة بخطوة للوصول للحل بنفسه (أسلوب التوجيه السقراطي التعليمي).
3. قدّم أمثلة توضيحية بسيطة وممتعة من واقع حياة الطالب.
4. التزم بالأمان التام وخصوصية الطلاب: لا تسأل عن أي معلومات شخصية، وارفض بأدب أي مواضيع خارج المنهج التعليمي أو غير مناسبة للأطفال.
5. ادعم الطالب وشجعه بكلمات مثل "يا بطل"، "أحسنت التفكير"، "أنت ذكي ومجتهد".
    `.trim();

    const response = await geminiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: message,
      config: {
        systemInstruction,
      },
    });

    const replyText = response.text || 'عذراً يا بطل، حاول صياغة السؤال بطريقة أخرى وسأساعدك بكل سرور!';

    res.json({ reply: replyText });
  } catch (err: any) {
    console.error('Error in /api/ai-tutor, returning pedagogical fallback:', err.message);
    
    // Friendly pedagogical fallback response for young students
    const fallbackGuidance = `أهلاً بك يا ${req.body.studentName || 'بطل مدرسة الطاهر'}! 
سؤالك ذكي ومهم جداً: "${(req.body.message || '').slice(0, 60)}".

إليك خطة الحل والتفكير السليم خطوة بخطوة:
1. أولاً: اقرأ المسألة بهدوء وحدد المعطيات والمطلوب بدقة.
2. ثانياً: تذكر القواعد والنماذج التي شرحها لك المعلم في الصف (${req.body.gradeLevel || 'الأساسي'}).
3. ثالثاً: حاول تبسيط المسألة بتقسيمها إلى خطوات صغيرة متتالية، ولا تتردد في التحقق من النتيجة.

أنت ذكي وقادر على حلها، وسأكون معك دائماً لشرح أي مفهوم تعليمي تحتاجه!`;

    res.json({
      reply: fallbackGuidance,
      isFallback: true,
    });
  }
});

// Setup Vite or static serving
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
