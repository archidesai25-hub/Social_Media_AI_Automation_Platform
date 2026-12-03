const axios = require('axios');

/**
 * Generate social media content using Google Gemini API or template fallback engine.
 */
const generateContent = async ({ prompt, tone = 'Professional', platform = 'Instagram', contentType = 'Educational', targetAudience, keywords, cta, generateImage = true }) => {
  const apiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    try {
      const geminiPrompt = `You are an expert social media copywriter and content strategist.
Write an engaging social media post based on the following details:
- Topic / Idea: "${prompt}"
- Social Platform: ${platform}
- Content Type: ${contentType}
- Tone of Voice: ${tone}
${targetAudience ? `- Target Audience: ${targetAudience}` : ''}
${keywords ? `- Keywords to include: ${keywords}` : ''}
${cta ? `- Call to Action: ${cta}` : ''}

Respond STRICTLY in valid JSON format with no markdown wrappers or code fence indicators, containing exactly these keys:
{
  "title": "A short engaging 3-6 word title for this post",
  "caption": "The complete formatted caption with emoji, paragraph line breaks, and clear structure tailored for ${platform}",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "cta": "Clear call to action string"
}`;

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          contents: [{ parts: [{ text: geminiPrompt }] }]
        },
        { headers: { 'Content-Type': 'application/json' }, timeout: 12000 }
      );

      const responseText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (responseText) {
        // Clean markdown backticks if returned
        const cleanedText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanedText);

        const sampleImages = [
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80'
        ];
        const randomImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];

        return {
          title: parsed.title || `${tone} ${platform} Post`,
          caption: parsed.caption || prompt,
          content: parsed.caption || prompt,
          hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : ['#socialmedia', '#automation'],
          cta: parsed.cta || cta || 'Follow for more insights! 🚀',
          mediaUrl: generateImage ? randomImage : ''
        };
      }
    } catch (err) {
      console.warn('Gemini API call failed or timed out, using fallback template engine:', err.message);
    }
  }

  // Smart Fallback Content Generation
  return generateFallbackContent({ prompt, tone, platform, contentType, targetAudience, keywords, cta, generateImage });
};

/**
 * Fallback Content Generator
 */
const generateFallbackContent = ({ prompt, tone, platform, contentType, cta, generateImage }) => {
  const cleanPrompt = prompt.trim();
  const title = `${tone} ${platform} Post: ${cleanPrompt.substring(0, 30)}...`;

  const toneEmojis = {
    Professional: '💼',
    Creative: '🎨',
    Funny: '😂',
    Minimalist: '✨',
    Excited: '🚀',
    Inspirational: '💡',
    Friendly: '👋'
  };

  const emoji = toneEmojis[tone] || '✨';

  const caption = `${emoji} ${cleanPrompt}\n\nHere are 3 key takeaways for your team:\n\n1️⃣ Clear execution & goal setting\n2️⃣ Leveraging modern tools for speed\n3️⃣ Continuous feedback loops for improvement\n\nWhat are your thoughts on this approach? Let's discuss in the comments below! 👇`;

  const hashtags = [
    `#${platform.toLowerCase()}`,
    `#${tone.toLowerCase()}`,
    '#contentcreation',
    '#socialstrategy',
    '#productivity'
  ];

  const sampleImages = [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80'
  ];
  const randomImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];

  return {
    title,
    caption,
    content: caption,
    hashtags,
    cta: cta || 'Follow for more updates! 📌',
    mediaUrl: generateImage ? randomImage : ''
  };
};

/**
 * Improve/Refine Content (Make Shorter or Longer)
 */
const improveContent = async ({ caption, action = 'shorter' }) => {
  if (action === 'shorter') {
    const sentences = caption.split('\n').filter(Boolean);
    const shortened = sentences.slice(0, Math.max(1, Math.floor(sentences.length / 2))).join('\n\n');
    return {
      caption: shortened || caption,
      hashtags: ['#quicktips', '#insights', '#growth']
    };
  } else {
    const expanded = `${caption}\n\n💡 Pro Tip: Consistency is key when expanding reach across channels. Make sure to engage with your audience early in the comments section!`;
    return {
      caption: expanded,
      hashtags: ['#deepdive', '#strategy', '#marketingtips', '#growthhacking']
    };
  }
};

/**
 * Generate Hashtags based on topic
 */
const generateHashtags = async ({ topic }) => {
  const words = (topic || 'social media').toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter((w) => w.length > 3);
  const tags = words.map((w) => `#${w}`);
  tags.push('#contentstudio', '#socialmarketing', '#growth');
  return { hashtags: Array.from(new Set(tags)) };
};

module.exports = {
  generateContent,
  improveContent,
  generateHashtags
};
