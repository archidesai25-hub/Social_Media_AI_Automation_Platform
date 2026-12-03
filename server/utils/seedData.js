const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Post = require('../models/Post');
const SocialAccount = require('../models/SocialAccount');
const Media = require('../models/Media');
const Analytics = require('../models/Analytics');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/social_media_automation');
    console.log('Connected to MongoDB for seeding...');

    await User.deleteMany();
    await Post.deleteMany();
    await SocialAccount.deleteMany();
    await Media.deleteMany();
    await Analytics.deleteMany();

    const user = await User.create({
      name: 'Alex Morgan',
      email: 'demo@example.com',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      preferredTone: 'Professional',
      defaultPlatform: 'Instagram'
    });

    console.log(`Created Demo User: ${user.email} (Password: password123)`);

    // Create Social Accounts
    const accounts = await SocialAccount.create([
      { user: user._id, platform: 'Instagram', accountName: '@alex_creates', accountId: 'ig_1001', connected: true },
      { user: user._id, platform: 'LinkedIn', accountName: 'Alex Morgan, MBA', accountId: 'li_2002', connected: true },
      { user: user._id, platform: 'X', accountName: '@alex_tech', accountId: 'x_3003', connected: true },
      { user: user._id, platform: 'Facebook', accountName: 'Alex Morgan Digital', accountId: 'fb_4004', connected: false }
    ]);

    // Create Posts
    const posts = await Post.create([
      {
        user: user._id,
        platform: 'Instagram',
        title: 'AI Productivity Tips for Designers',
        caption: '🚀 5 AI Tools that saved me 15 hours of design work this week!\n\n1️⃣ Midjourney - Rapid visual ideation\n2️⃣ ChatGPT - Copywriting & taglines\n3️⃣ Figma AI - Auto-layout cleanup\n4️⃣ Remove.bg - One-click background removal\n5️⃣ Synthesia - Quick video avatars\n\nWhich tool is part of your daily stack?',
        hashtags: ['#design', '#productivity', '#aitools', '#creatives', '#tech'],
        cta: 'Save this post for your next project! 📌',
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        contentType: 'Tips',
        status: 'Published',
        publishedAt: new Date(Date.now() - 86400000 * 2)
      },
      {
        user: user._id,
        platform: 'LinkedIn',
        title: 'Building Scalable SaaS MVPs',
        caption: 'Building an MVP is not about cutting corners—it is about hyper-focusing on core user value.\n\nHere are 3 rules we follow when launching new web apps:\n\n• Keep authentication fast & seamless\n• Prioritize intuitive UI over feature bloat\n• Instrument analytics from day 1 to learn fast\n\nWhat is your #1 principle when building web products?',
        hashtags: ['#saas', '#webdevelopment', '#startup', '#techlead'],
        cta: 'Connect with me for fullstack tips!',
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
        contentType: 'Educational',
        status: 'Scheduled',
        scheduledAt: new Date(Date.now() + 86400000 * 1)
      },
      {
        user: user._id,
        platform: 'X',
        title: 'The Future of AI Automation',
        caption: 'AI won\'t replace creators. Creators using AI will replace creators who don\'t.\n\nAutomate the repetitive grunt work so you can spend 90% of your time on strategy & high-level thinking.',
        hashtags: ['#AI', '#automation', '#creatoreconomy'],
        cta: 'Retweet if you agree! 🔄',
        contentType: 'Inspirational',
        status: 'Draft'
      }
    ]);

    // Create Media Library items
    await Media.create([
      {
        user: user._id,
        url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        filename: 'abstract_gradient_art.jpg',
        mimeType: 'image/jpeg',
        size: 1024500
      },
      {
        user: user._id,
        url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
        filename: 'team_working_laptop.jpg',
        mimeType: 'image/jpeg',
        size: 1450200
      },
      {
        user: user._id,
        url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
        filename: 'analytics_charts_dashboard.jpg',
        mimeType: 'image/jpeg',
        size: 890000
      }
    ]);

    // Create Analytics records
    await Analytics.create([
      {
        user: user._id,
        post: posts[0]._id,
        platform: 'Instagram',
        likes: 340,
        comments: 48,
        shares: 22,
        impressions: 2850,
        engagement: 410,
        date: new Date(Date.now() - 86400000 * 2)
      }
    ]);

    console.log('Seeding finished successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
