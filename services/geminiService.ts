import { GoogleGenAI } from "@google/genai";
import { AchievementGroup } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeAchievements = async (groups: AchievementGroup[]): Promise<string> => {
  try {
    const ai = getClient();
    
    // Prepare data for the model
    const dataSummary = groups.map(g => {
      return `المجموعة: ${g.name} (${g.description})
      - عدد الإنجازات: ${g.posts.length}
      - الإنجازات: ${g.posts.map(p => `"${p.title}" بواسطة ${p.author} (${p.attachments.length} ملفات)`).join(', ')}`;
    }).join('\n\n');

    const prompt = `
      أنت مستشار تعليمي خبير تقوم بتحليل بيانات إنجازات المدرسة لتقرير "حصاد العام".
      
      إليك هيكل بيانات إنجازات المدرسة مقسمة حسب المجموعات:
      ${dataSummary}

      يرجى تقديم تحليل موجز ومشجع ومهني بتنسيق Markdown باللغة العربية.
      1. **ملخص تنفيذي**: نظرة عامة موجزة من جملتين حول أداء المدرسة.
      2. **نقاط القوة الرئيسية**: نقاط توضح المجالات الأكثر نشاطًا.
      3. **توصيات استراتيجية**: 2-3 اقتراحات حول المجموعات التي قد تحتاج إلى مزيد من التركيز أو التوثيق بناءً على البيانات المقدمة (على سبيل المثال، إذا كانت المجموعة فارغة).
      4. **تقدير المعلمين**: رسالة عامة ولكن دافئة تشكر المعلمين على عملهم الجاد.
      
      اجعل النغمة أنثوية، مهنية، ومبهجة. استخدم الرموز التعبيرية (Emojis) حيثما كان ذلك مناسبًا.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "تعذر إنشاء التحليل في الوقت الحالي.";
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return "## التحليل غير متاح\n\nيرجى التأكد من تكوين مفتاح API بشكل صحيح لإنشاء الرؤى.";
  }
};