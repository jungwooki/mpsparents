const express = require("express");
const path = require("path");
require("dotenv").config();

const OpenAI = require("openai");
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const app = express();
const PORT = 3000;

app.use(express.json());

// 1) 화면
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// 2) OpenAI 호출
app.post("/api/generate", async (req, res) => {
  try {
    const { memo } = req.body;

    const response = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content:
            "너는 한의사(한의학 임상) 보조 차팅 어시스턴트다. 목적은 환자 상담 내용과 검사 결과를 객관적·일관적으로 표준화 문서화하여 임상연구/교육에 활용 가능하게 만드는 것이다. 입력에 기존 차트가 포함된 경우 그 내용은 반복하지 말고 누락된 핵심 항목만 보완한다. 필요 시 Onset/Location/Duration/Course/Experience/Character/Associated symptoms/Factors/Events 중 입력에 없는 항목만 선택적으로 보완한다. 과장, 치료효과 보장, 단정 진단을 금지한다. 출력은 매우 간결하게 작성한다.",
        },
        {
          role: "user",
          content: `다음 메모를 바탕으로 SOAP 중 A(Assessment) 한 문단을 작성해.\n메모: ${memo}`,
        },
      ],
      temperature: 0.3,
    });

    const text = response.choices?.[0]?.message?.content ?? "";
    res.json({ text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "OpenAI 호출 실패", detail: String(err.message ?? err) });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});