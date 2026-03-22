import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { videoTitle, topic, platform, hook, brandColors } = await req.json();
    if (!videoTitle?.trim()) {
      return NextResponse.json({ error: "Video title is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert YouTube/TikTok/Instagram thumbnail designer and video marketing strategist. Generate compelling thumbnail concepts that maximize click-through rates while maintaining ethical practices. Never recommend deceptive or misleading thumbnails.`,
        },
        {
          role: "user",
          content: `Generate 3 thumbnail concept variations for the following video:

**Video Title:** ${videoTitle}
**Topic/Niche:** ${topic || "General"}
**Target Platform:** ${platform || "YouTube"}
**Main Hook / Angle:** ${hook || "Engaging hook"}
**Brand Colors:** ${brandColors || "None specified"}

For each variation provide:

## Thumbnail Concept [N]: [Concept Name]
- **Headline Text (overlay):** (Short bold text for the thumbnail, max 3-5 words)
- **Sub-text:** (Secondary text line if needed)
- **Visual Elements:** (Describe the background, subject, expressions, props)
- **Color Palette:** (Specific hex codes recommended for this variation)
- **Emoji Usage:** (Which emojis to include and where)
- **Text Placement:** (Top, center, or bottom; left or right)
- **Expression/Face:** (Recommended facial expression for human subjects)
- **Style Notes:** (Art direction tips, contrast, composition)

## Platform-Specific Tips
- Recommended dimensions and aspect ratios
- Mobile vs desktop visibility considerations
- Platform best practices for ${platform || "YouTube"}

## Ethical Thumbnail Guidelines
- Common practices to avoid (clickbait without substance)
- How to make thumbnails compelling without being deceptive
- Tips for setting accurate viewer expectations

Format everything clearly with ### headers.`,
        },
      ],
      max_tokens: 1400,
      temperature: 0.8,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
