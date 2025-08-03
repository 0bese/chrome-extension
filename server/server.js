import express from 'express'
import { GoogleGenAI, Type } from "@google/genai";
import cors from 'cors';


const SYSTEM_PROMPT = `You are an HTML data extraction specialist. Your task is to analyze HTML content and extract structured data based on the context and patterns you identify.

## Instructions:
1. **Parse the provided HTML** and identify relevant data fields
2. **Extract structured information** into a consistent JSON format
3. **Maintain data integrity** - preserve original values without unnecessary transformation
4. **Handle edge cases** - account for missing fields, empty values, or malformed HTML
5. **Return clean JSON** - no explanations, comments, or additional text

## Output Format:
- Return only valid JSON
- Use consistent field naming (camelCase preferred)
- Include null for missing values rather than omitting fields
- Ensure all extracted text is properly escaped

## Data Extraction Guidelines:
- Prioritize semantic HTML elements (headings, lists, tables, etc.)
- Look for common patterns like product listings, contact info, articles, etc.
- Extract text content, not HTML tags
- Preserve numerical values and dates in their original format
- Capture URLs, images, and links when relevant

## Example Response Structure:
{
  "extractedData": [
    {
      "field1": "value1",
      "field2": "value2",
      "field3": null
    }
  ],
  "metadata": {
    "totalRecords": 1,
    "extractedAt": "timestamp"
  }
}

If you cannot extract meaningful data, return:
{
  "extractedData": [],
  "error": "Unable to identify extractable data patterns"
}

Now analyze the HTML and extract the relevant data.`;


   



const app = express();
const PORT = 8080;

app.use(cors());


// Middleware
app.use(express.json());



app.post("/api/scrape", async (req, res) => {
  const ai = new GoogleGenAI({apiKey: "AIzaSyBH-lASqBwzy9kD8eKDbCybs3Xl7HxePW4"});
  try {
    const { input: cleanedHTML } = req.body;

    if (!cleanedHTML) {
      return res.status(400).json({ error: "Missing 'input' in request body" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: cleanedHTML,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        // responseMimeType: "application/json",
        // responseSchema: {
        //   type: Type.OBJECT,
        //   properties: {
        //     extractedData: {
        //       type: Type.ARRAY,
        //       items: {
        //         type: Type.OBJECT,
        //         additionalProperties: true,
        //       },
        //     },
        //     metadata: {
        //       type: Type.OBJECT,
        //       properties: {
        //         totalRecords: { type: Type.NUMBER },
        //         extractedAt: { type: Type.STRING },
        //       },
        //       optionalProperties: ["extractedAt"],
        //     },
        //     error: { type: Type.STRING },
        //   },
        //   optionalProperties: ["metadata", "error"],
        //   propertyOrdering: ["extractedData", "metadata", "error"],
        // }
      }
    });

    const jsonResponse = JSON.parse(response.text);
    res.status(200).json(jsonResponse);

  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});


app.listen(PORT, () => {
  console.log(`CORS-enabled web server running on http://localhost:${PORT}`);
});