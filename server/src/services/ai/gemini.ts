import { GoogleGenerativeAI } from '@google/generative-ai';

export async function generateImage(
  apiKey: string,
  prompt: string,
  options: {
    aspectRatio?: '1:1' | '16:9' | '9:16';
  } = {}
): Promise<string> {
  const genAI = new GoogleGenerativeAI(apiKey);

  // Use Gemini's image generation model
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  // Gemini's native image generation
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `Generate an image: ${prompt}` }] }],
    generationConfig: {
      responseModalities: ['image', 'text'],
    } as unknown as Record<string, unknown>,
  });

  const response = result.response;

  // Extract image from response
  for (const candidate of response.candidates || []) {
    for (const part of candidate.content?.parts || []) {
      if ((part as { inlineData?: { mimeType: string; data: string } }).inlineData) {
        const inlineData = (part as { inlineData: { mimeType: string; data: string } }).inlineData;
        // Return as data URL
        return `data:${inlineData.mimeType};base64,${inlineData.data}`;
      }
    }
  }

  throw new Error('No image generated');
}

export async function analyzeImage(
  apiKey: string,
  imageUrl: string,
  prompt: string
): Promise<string> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  // If it's a data URL, extract the base64 data
  let imageData: { inlineData: { mimeType: string; data: string } };

  if (imageUrl.startsWith('data:')) {
    const matches = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (matches) {
      imageData = {
        inlineData: {
          mimeType: matches[1],
          data: matches[2],
        },
      };
    } else {
      throw new Error('Invalid data URL');
    }
  } else {
    // Fetch the image and convert to base64
    const response = await fetch(imageUrl);
    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const mimeType = response.headers.get('content-type') || 'image/jpeg';

    imageData = {
      inlineData: {
        mimeType,
        data: base64,
      },
    };
  }

  const result = await model.generateContent([
    { text: prompt },
    imageData,
  ]);

  return result.response.text();
}

export async function generateVideo(
  apiKey: string,
  imageUrl: string,
  prompt?: string,
  options: {
    duration?: number;
    fps?: number;
  } = {}
): Promise<string> {
  // Gemini video generation using Veo
  // Note: This is a placeholder - actual implementation depends on Gemini API availability
  const genAI = new GoogleGenerativeAI(apiKey);

  // For now, return a placeholder or use alternative
  console.log('Video generation requested:', { imageUrl, prompt, options });

  throw new Error('Gemini video generation not yet available. Please use an alternative provider.');
}

export async function interpolateFrames(
  apiKey: string,
  startFrameUrl: string,
  endFrameUrl: string,
  frames: number = 30
): Promise<string> {
  // Frame interpolation using Gemini
  // Note: This is a placeholder - actual implementation depends on Gemini API availability
  console.log('Frame interpolation requested:', { startFrameUrl, endFrameUrl, frames });

  throw new Error('Gemini frame interpolation not yet available. Please use an alternative provider.');
}
