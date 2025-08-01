const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.Gemini_API_KEY);
    this.model = this.genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash-exp",
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 4096,
      }
    });
  }

  async generateAssignment(prompt) {
    try {
      const systemPrompt = `You are an expert assignment generator. Create comprehensive, engaging assignments based on the given requirements. 

      Return the response in the following JSON format:
      {
        "title": "Assignment title",
        "description": "Detailed assignment description",
        "requirements": ["requirement 1", "requirement 2", ...],
        "hints": ["hint 1", "hint 2", ...],
        "expectedOutput": "What the student should produce",
        "rubric": {
          "criteria": [
            {
              "name": "Criteria name",
              "description": "What this criteria evaluates",
              "maxPoints": 25
            }
          ],
          "totalPoints": 100
        },
        "resources": [
          {
            "title": "Resource title",
            "url": "https://example.com",
            "type": "link"
          }
        ],
        "tags": ["tag1", "tag2", ...]
      }

      Make assignments practical, educational, and appropriate for the specified difficulty level.`;

      const result = await this.model.generateContent([
        { text: systemPrompt },
        { text: prompt }
      ]);

      const response = await result.response;
      const text = response.text();
      
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Could not parse JSON from AI response');
      }
    } catch (error) {
      console.error('Error generating assignment:', error);
      throw new Error('Failed to generate assignment');
    }
  }

  async evaluateSubmission(assignment, submission) {
    try {
      const systemPrompt = `You are an expert assignment evaluator. Provide detailed, constructive feedback on student submissions.

      Assignment Details:
      - Title: ${assignment.title}
      - Description: ${assignment.description}
      - Type: ${assignment.type}
      - Subject: ${assignment.subject}
      - Total Points: ${assignment.rubric?.totalPoints || 100}

      Evaluation Criteria:
      ${assignment.rubric?.criteria?.map(c => `- ${c.name}: ${c.description} (${c.maxPoints} points)`).join('\n') || 'General evaluation criteria'}

      Return the evaluation in this JSON format:
      {
        "score": 85,
        "feedback": "Overall feedback on the submission",
        "criteriaScores": [
          {
            "criteriaName": "Criteria name",
            "score": 20,
            "feedback": "Specific feedback for this criteria"
          }
        ],
        "strengths": ["strength 1", "strength 2", ...],
        "improvements": ["improvement 1", "improvement 2", ...],
        "detailedAnalysis": "Comprehensive analysis of the work"
      }

      Be constructive, specific, and encouraging in your feedback.`;

      let submissionContent = '';
      if (submission.content.text) {
        submissionContent += `Text Submission:\n${submission.content.text}\n\n`;
      }
      if (submission.content.code) {
        submissionContent += `Code Submission (${submission.content.language || 'Unknown'}):\n${submission.content.code}\n\n`;
      }

      const result = await this.model.generateContent([
        { text: systemPrompt },
        { text: `Student Submission:\n${submissionContent}` }
      ]);

      const response = await result.response;
      const text = response.text();
      
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Could not parse JSON from AI response');
      }
    } catch (error) {
      console.error('Error evaluating submission:', error);
      throw new Error('Failed to evaluate submission');
    }
  }

  async analyzeImage(imageData, context = '') {
    try {
      const result = await this.model.generateContent([
        { text: `Analyze this image in the context of: ${context}. Provide a detailed description of what you see and how it relates to the assignment.` },
        {
          inlineData: {
            mimeType: imageData.mimetype,
            data: imageData.buffer.toString('base64')
          }
        }
      ]);

      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error analyzing image:', error);
      throw new Error('Failed to analyze image');
    }
  }

  async generateCodeExplanation(code, language) {
    try {
      const prompt = `Explain this ${language} code in detail. Break down what each part does and provide suggestions for improvement if any:

\`\`\`${language}
${code}
\`\`\`

Provide explanations that are educational and help the student understand the concepts.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error explaining code:', error);
      throw new Error('Failed to explain code');
    }
  }
}

module.exports = new GeminiService();
