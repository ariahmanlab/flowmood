import OpenAI from 'openai';

export async function generateImage(
  apiKey: string,
  prompt: string,
  options: {
    size?: '1024x1024' | '1792x1024' | '1024x1792';
    quality?: 'standard' | 'hd';
    style?: 'vivid' | 'natural';
  } = {}
): Promise<string> {
  const openai = new OpenAI({ apiKey });

  const response = await openai.images.generate({
    model: 'dall-e-3',
    prompt,
    n: 1,
    size: options.size || '1024x1024',
    quality: options.quality || 'standard',
    style: options.style || 'vivid',
  });

  const imageUrl = response.data[0]?.url;
  if (!imageUrl) {
    throw new Error('No image generated');
  }

  return imageUrl;
}

export async function editImage(
  apiKey: string,
  imageUrl: string,
  prompt: string,
  maskUrl?: string
): Promise<string> {
  const openai = new OpenAI({ apiKey });

  // Download image and convert to buffer
  const imageResponse = await fetch(imageUrl);
  const imageBuffer = await imageResponse.arrayBuffer();
  const imageBlob = new Blob([imageBuffer], { type: 'image/png' });
  const imageFile = new File([imageBlob], 'image.png', { type: 'image/png' });

  let maskFile: File | undefined;
  if (maskUrl) {
    const maskResponse = await fetch(maskUrl);
    const maskBuffer = await maskResponse.arrayBuffer();
    const maskBlob = new Blob([maskBuffer], { type: 'image/png' });
    maskFile = new File([maskBlob], 'mask.png', { type: 'image/png' });
  }

  const response = await openai.images.edit({
    model: 'dall-e-2',
    image: imageFile,
    mask: maskFile,
    prompt,
    n: 1,
    size: '1024x1024',
  });

  const resultUrl = response.data[0]?.url;
  if (!resultUrl) {
    throw new Error('No image generated');
  }

  return resultUrl;
}

export async function textToSpeech(
  apiKey: string,
  text: string,
  options: {
    voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
    speed?: number;
  } = {}
): Promise<Buffer> {
  const openai = new OpenAI({ apiKey });

  const response = await openai.audio.speech.create({
    model: 'tts-1',
    voice: options.voice || 'alloy',
    input: text,
    speed: options.speed || 1.0,
  });

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function analyzeImage(
  apiKey: string,
  imageUrl: string,
  prompt: string
): Promise<string> {
  const openai = new OpenAI({ apiKey });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: imageUrl } },
        ],
      },
    ],
    max_tokens: 1000,
  });

  return response.choices[0]?.message?.content || '';
}
