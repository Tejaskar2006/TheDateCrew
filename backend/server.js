const express = require('express');
const cors = require('cors');
const fs = require('fs');
const dotenv = require('dotenv');
const { GoogleGenAI } = require('@google/genai');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Load Data
let profiles = JSON.parse(fs.readFileSync('profiles.json', 'utf-8'));
let matchmakers = JSON.parse(fs.readFileSync('matchmakers.json', 'utf-8'));

// Initialize Gemini
let ai;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

// 1. Auth Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const matchmaker = matchmakers.find(m => m.username === username && m.password === password);
  if (matchmaker) {
    res.json({ id: matchmaker.id, name: matchmaker.name, username: matchmaker.username });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// 2. Get Assigned Customers
app.get('/api/customers', (req, res) => {
  const mmId = req.query.mmId;
  const matchmaker = matchmakers.find(m => m.id === mmId);
  if (!matchmaker) return res.status(404).json({ error: 'Matchmaker not found' });
  
  const assigned = profiles.filter(p => matchmaker.assignedCustomers.includes(p.id));
  // Return summarized data for list view
  const summary = assigned.map(p => ({
    id: p.id,
    name: `${p.firstName} ${p.lastName}`,
    age: p.age,
    city: p.city,
    maritalStatus: p.maritalStatus,
    statusTag: p.statusTag
  }));
  res.json(summary);
});

// 3. Get Specific Customer
app.get('/api/customers/:id', (req, res) => {
  const customer = profiles.find(p => p.id === req.params.id);
  if (customer) {
    res.json(customer);
  } else {
    res.status(404).json({ error: 'Customer not found' });
  }
});

// Helper: Rule-based matching
const findRuleBasedMatches = (customer) => {
  return profiles.filter(p => {
    if (p.id === customer.id) return false; // Not self
    if (p.gender === customer.gender) return false; // Opposite gender only

    if (customer.gender === 'Male') {
      // Men looking for women: younger, shorter, earn less, matching kids view
      const isYounger = p.age <= customer.age;
      const isShorter = parseFloat(p.height) <= parseFloat(customer.height);
      const earnsLess = p.incomeNum <= customer.incomeNum;
      const matchesKids = p.wantKids === 'Maybe' || customer.wantKids === 'Maybe' || p.wantKids === customer.wantKids;
      return isYounger && isShorter && earnsLess && matchesKids;
    } else {
      // Women looking for men: compatible profession (rough proxy: both employed), earn same/more
      const earnsMore = p.incomeNum >= customer.incomeNum;
      const matchingValues = p.religion === customer.religion; // Simplified proxy for values
      return earnsMore && matchingValues;
    }
  }).slice(0, 10); // Limit to top 10 initial filters
};

// Helper: AI generation with fallback
const generateWithFallback = async (prompt) => {
  if (!ai) throw new Error("AI not initialized");
  try {
    return await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });
  } catch (err1) {
    console.warn("gemini-2.5-flash failed, falling back to gemini-2.0-flash. Error:", err1.message);
    try {
      return await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: prompt
      });
    } catch (err2) {
      console.warn("gemini-2.0-flash failed, falling back to gemini-flash-latest. Error:", err2.message);
      return await ai.models.generateContent({
        model: 'gemini-flash-latest',
        contents: prompt
      });
    }
  }
};

// 4. Get Matches & AI Scoring
app.get('/api/customers/:id/matches', async (req, res) => {
  const customer = profiles.find(p => p.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const potentialMatches = findRuleBasedMatches(customer);
  
  if (!ai) {
    // Fallback if no AI key
    return res.json(potentialMatches.map(m => ({
      ...m,
      matchScore: Math.floor(Math.random() * 20) + 70, // 70-90
      matchReason: "Matches basic criteria.",
      greenFlags: ["Similar background"],
      frictionPoints: ["Needs further discussion"]
    })));
  }

  try {
    // Minimized data for AI, explicitly adding Indian matchmaking fields
    const custProfile = `Name: ${customer.firstName}, Age: ${customer.age}, Job: ${customer.designation}, Religion: ${customer.religion}, Diet: ${customer.diet}, Manglik: ${customer.manglik}, Family: ${customer.familyType} (${customer.familyValues}), Drink/Smoke: ${customer.drinking}/${customer.smoking}, Kids: ${customer.wantKids}`;
    const matchesProfiles = potentialMatches.map(m => `ID: ${m.id}, Name: ${m.firstName}, Age: ${m.age}, Job: ${m.designation}, Religion: ${m.religion}, Diet: ${m.diet}, Manglik: ${m.manglik}, Family: ${m.familyType} (${m.familyValues}), Drink/Smoke: ${m.drinking}/${m.smoking}, Kids: ${m.wantKids}`).join('\n');

    const prompt = `You are an expert Indian matchmaker. Evaluate the compatibility of this client:\n${custProfile}\n\nAgainst these potential matches:\n${matchesProfiles}\n\nFor each match, provide a JSON object in an array with 'id', 'score' (0-100), 'reason' (1 sentence summary), 'greenFlags' (array of 1-2 bullet points on strong cultural/lifestyle alignment), and 'frictionPoints' (array of 1-2 bullet points on potential issues like Diet/Manglik mismatches). Return ONLY a valid JSON array.`;

    const response = await generateWithFallback(prompt);

    let aiOutput = response.text.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
    let aiScores = [];
    try {
      aiScores = JSON.parse(aiOutput);
    } catch(e) {
      console.error("Failed to parse Gemini output:", aiOutput);
    }

    const finalMatches = potentialMatches.map(m => {
      const scoreObj = aiScores.find(s => s.id === m.id) || {};
      return {
        ...m,
        matchScore: scoreObj.score || Math.floor(Math.random() * 20) + 70,
        matchReason: scoreObj.reason || "Matches basic criteria.",
        greenFlags: scoreObj.greenFlags || ["Similar cultural background"],
        frictionPoints: scoreObj.frictionPoints || ["Review full profile for specifics"]
      };
    });
    
    // Sort by highest score
    finalMatches.sort((a, b) => b.matchScore - a.matchScore);

    res.json(finalMatches);
  } catch (error) {
    console.error("AI matching error:", error);
    res.status(500).json({ error: 'Failed to generate AI matches' });
  }
});

// 5. Generate Email Intro
app.post('/api/customers/:id/generate-email', async (req, res) => {
  const { matchId } = req.body;
  const customer = profiles.find(p => p.id === req.params.id);
  const match = profiles.find(p => p.id === matchId);

  if (!customer || !match) return res.status(404).json({ error: 'Profiles not found' });

  if (!ai) {
    return res.json({ email: `Hi ${customer.firstName},\n\nI have a great match for you: ${match.firstName}, a ${match.age}-year-old ${match.designation}. Let me know if you are interested!\n\nBest,\nYour Matchmaker`});
  }

  try {
    const prompt = `You are a professional matchmaker at The Date Crew. Write a short, warm, and personalized introductory email (3-4 sentences max) to ${customer.firstName} suggesting ${match.firstName} (${match.age}, ${match.designation} in ${match.city}) as a potential match. Highlight 1-2 reasons they might be compatible based on their shared background (e.g. they both speak ${customer.languages[0]}).`;
    
    const response = await generateWithFallback(prompt);

    res.json({ email: response.text });
  } catch (error) {
    console.error("AI email error:", error);
    res.status(500).json({ error: 'Failed to generate email' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
