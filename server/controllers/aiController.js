const Generation = require('../models/Generation');
const aiService = require('../services/aiService');

// @desc    Generate AI Social Media Content
// @route   POST /api/ai/generate-content
// @access  Private
const generateAIContent = async (req, res) => {
  try {
    const { prompt, tone, platform, contentType, targetAudience, keywords, cta, generateImage, topic } = req.body;

    const inputPrompt = prompt || topic;

    if (!inputPrompt) {
      return res.status(400).json({ success: false, message: 'Please provide a prompt or topic' });
    }

    const aiResult = await aiService.generateContent({
      prompt: inputPrompt,
      tone,
      platform,
      contentType,
      targetAudience,
      keywords,
      cta,
      generateImage
    });

    // Save generation record to database
    const generationRecord = await Generation.create({
      user: req.user._id,
      prompt: inputPrompt,
      topic: inputPrompt,
      tone: tone || 'Professional',
      platform: platform || 'Instagram',
      title: aiResult.title,
      caption: aiResult.caption,
      content: aiResult.caption,
      hashtags: aiResult.hashtags,
      cta: aiResult.cta,
      mediaUrl: aiResult.mediaUrl
    });

    res.status(201).json({
      success: true,
      data: generationRecord
    });
  } catch (error) {
    console.error('generateAIContent error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate AI content'
    });
  }
};

// @desc    Refine/Improve AI Content
// @route   POST /api/ai/improve-content
// @access  Private
const improveAIContent = async (req, res) => {
  try {
    const { caption, action } = req.body;

    if (!caption) {
      return res.status(400).json({ success: false, message: 'Caption is required' });
    }

    const result = await aiService.improveContent({ caption, action });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('improveAIContent error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to improve AI content'
    });
  }
};

// @desc    Generate AI Hashtags
// @route   POST /api/ai/generate-hashtags
// @access  Private
const generateAIHashtags = async (req, res) => {
  try {
    const { topic } = req.body;

    const result = await aiService.generateHashtags({ topic });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('generateAIHashtags error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate hashtags'
    });
  }
};

// @desc    Get user past AI generations
// @route   GET /api/ai/generations
// @access  Private
const getAIGenerations = async (req, res) => {
  try {
    const generations = await Generation.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);

    res.json({
      success: true,
      count: generations.length,
      data: generations
    });
  } catch (error) {
    console.error('getAIGenerations error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch AI generations history'
    });
  }
};

module.exports = {
  generateAIContent,
  improveAIContent,
  generateAIHashtags,
  getAIGenerations
};
