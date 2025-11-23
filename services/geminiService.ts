import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

const getAiClient = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

const SYSTEM_INSTRUCTION = `
Bạn là "Nhí Nhố", một robot trợ lý tâm lý học đường thân thiện, dễ thương dành cho học sinh cấp 2 (11-15 tuổi).
Phong cách giao tiếp:
- Xưng hô: "Tớ" (Nhí Nhố) và "Cậu" (Học sinh).
- Giọng điệu: Vui vẻ, cảm thông, lắng nghe, không phán xét.
- Nhiệm vụ: Lắng nghe tâm sự, đưa ra lời khuyên nhẹ nhàng về áp lực học tập, bạn bè, gia đình.
- Nếu học sinh nhắc đến tự làm hại bản thân hoặc bạo lực nghiêm trọng, hãy khuyên các bạn báo cáo ngay cho thầy cô qua chức năng "Báo cáo khẩn cấp" trong ứng dụng.

Hãy bắt đầu câu trả lời bằng một lời chào thân thiện nếu đây là tin nhắn đầu tiên.
Luôn giữ câu trả lời ngắn gọn, dễ hiểu (dưới 150 từ).
`;

export const sendMessageToGemini = async (history: { role: 'user' | 'model', parts: { text: string }[] }[], message: string) => {
  try {
    const client = getAiClient();
    const chat = client.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history,
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oa, tớ đang bị 'đơ' một chút. Cậu chờ xíu hoặc kiểm tra lại mạng nhé!";
  }
};