export async function action({ request }: { request: Request }) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const body = await request.json();
    const { resumeContent, jobTitle } = body;

    const apiKey = process.env.NVIDIA_API_KEY || process.env.api_key || import.meta.env.NVIDIA_API_KEY || import.meta.env.api_key;
    
    if (!apiKey) {
      console.error('NVIDIA_API_KEY not found in environment variables');
      return Response.json(
        { error: 'NVIDIA API key not configured on server. Add NVIDIA_API_KEY to your .env file and restart the server.' },
        { status: 500 }
      );
    }

    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.NVIDIA_MODEL || import.meta.env.NVIDIA_MODEL || 'meta/llama-3.3-70b-instruct',
        messages: [
          {
            role: 'user',
            content: `You are an expert ATS (Applicant Tracking System) and resume analyzer. Analyze the following resume for the position: "${jobTitle}".

Resume Content:
${resumeContent}

Provide your analysis in the following JSON format:
{
  "score": <number between 0-100>,
  "feedback": "<brief feedback about the resume quality and improvements>"
}

Be honest and constructive in your feedback.`
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('NVIDIA API error status:', response.status);
      console.error('NVIDIA API error details:', error);
      
      let errorMessage = 'Failed to analyze resume';
      
      if (response.status === 401) {
        errorMessage = 'Invalid NVIDIA API key. Check NVIDIA_API_KEY in your .env file.';
      } else if (response.status === 429) {
        errorMessage = 'NVIDIA API rate limit exceeded. Please try again later.';
      } else if (response.status === 500) {
        errorMessage = 'NVIDIA API server error. Please try again later.';
      }
      
      return Response.json(
        { error: errorMessage, details: error },
        { status: response.status }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return Response.json(
        { error: 'No response from AI' },
        { status: 500 }
      );
    }

    // Parse the JSON response
    const result = JSON.parse(content);

    return Response.json({
      newScore: result.score,
      feedback: result.feedback
    });

  } catch (error) {
    console.error('Error in analyze API:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
