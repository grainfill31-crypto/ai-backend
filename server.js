import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
app.use(cors());
app.use(express.json());

// 从环境变量读取 API Key（Vercel 中设置）
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post('/api/chat', async (req, res) => {
  try {
    const { profession, values, cardName, cardDesc, question } = req.body;
    const valuesStr = values.join('、');
    const prompt = `你是一个未来学家，正在帮助一位青少年探索未来职业。他的理想职业是「${profession}」，价值观是「${valuesStr}」。他抽到了一张未来趋势卡：「${cardName}」——${cardDesc}。他问：${question}。请结合他的职业和价值观，给出有洞察力的、启发性的回答（约100-150字），帮助他思考这个趋势可能带来的机会或挑战。`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 300,
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply });
  } catch (error) {
    console.error('API 调用失败:', error);
    res.status(500).json({ error: 'AI 服务出错' });
  }
});

// 【关键】导出 app，供 Vercel 作为 Serverless 函数使用
export default app;