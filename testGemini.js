// Test Gemini API
// Chạy: node testGemini.js

const { GoogleGenerativeAI } = require("@google/generative-ai");

const API_KEY = "AIzaSyBby0RceVgGOxc55DwNBkR5-aXlFce8c5E"; // Your key from .env

async function testGemini() {
  console.log("🔍 Testing Gemini API...");
  console.log("API Key:", API_KEY.substring(0, 20) + "...");

  const genAI = new GoogleGenerativeAI(API_KEY);

  // Test different models
  const modelsToTest = [
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro",
    "gemini-1.0-pro",
  ];

  for (const modelName of modelsToTest) {
    try {
      console.log(`\n📝 Testing model: ${modelName}`);

      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Say hello");
      const response = await result.response;
      const text = response.text();

      console.log(`✅ SUCCESS with ${modelName}`);
      console.log(`Response: ${text.substring(0, 50)}...`);

      // If success, this is our model!
      console.log(`\n🎉 USE THIS MODEL: ${modelName}`);
      break;
    } catch (error) {
      console.log(`❌ FAILED with ${modelName}`);
      console.log(`Error: ${error.message.substring(0, 100)}...`);
    }
  }
}

testGemini().catch(console.error);
