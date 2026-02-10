console.log("Your API Key starts with:", process.env.GEMINI_API_KEY?.substring(0, 7));
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(express.json());
app.use(cors());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const CHITKARA_EMAIL = "pranav2258.be23@chitkara.edu.in"; 

// --- MATH LOGIC HELPERS ---

// Fibonacci: 
const getFibonacci = (n) => {
    if (typeof n !== 'number' || n <= 0) return [];
    let series = [0, 1];
    for (let i = 2; i < n; i++) series.push(series[i - 1] + series[i - 2]);
    return series.slice(0, n);
};

// Prime: 
const isPrime = num => {
    for (let i = 2, s = Math.sqrt(num); i <= s; i++) if (num % i === 0) return false;
    return num > 1;
};

// HCF (GCD): 
const getHCF = (arr) => {
    if (!arr || arr.length === 0) return 0;
    if (arr.length === 1) return arr[0];
    return arr.reduce(gcd);
};

// LCM: 
const getLCM = (arr) => {
    if (!arr || arr.length === 0) return 0;
    if (arr.length === 1) return arr[0];
    return arr.reduce((a, b) => (a * b) / gcd(a, b));
};

// --- API ENDPOINTS ---

// 1. GET /health [cite: 23, 94]
app.get('/health', (req, res) => {
    res.json({ is_success: true, official_email: CHITKARA_EMAIL });
});

// 2. POST /bfhl [cite: 22, 30]
app.post('/bfhl', async (req, res) => {
    try {
        const keys = Object.keys(req.body);
        if (keys.length !== 1) return res.status(400).json({ is_success: false, message: "Only one key allowed" });

        const key = keys[0];
        const input = req.body[key];
        let result;

        switch (key) {
            case 'fibonacci':
                result = getFibonacci(input);
                break;
            case 'prime':
                result = input.filter(isPrime);
                break;
            case 'lcm':
                result = getLCM(input);
                break;
            case 'hcf':
                result = input.reduce(gcd);
                break;
            case 'AI':
                const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
                const prompt = `Answer in exactly one single word: ${input}`;
                const aiRes = await model.generateContent(prompt);
                result = aiRes.response.text().trim().replace(/[^\w]/g, '');
                break;
            default:
                return res.status(400).json({ is_success: false, message: "Invalid key" });
        }

        res.json({ is_success: true, official_email: CHITKARA_EMAIL, data: result });

    } catch (error) {
    console.error("THE ACTUAL ERROR:", error); // This shows the error in your terminal
    res.status(500).json({ is_success: false, message: error.message });
}
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));