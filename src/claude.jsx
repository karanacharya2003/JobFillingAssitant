
import React, { useState, useRef } from 'react';
import './App.css'; // We'll create this file for styling
export default function Claude(){


//     const [count, setCount] = useState(0);

//    const cmount= (count) => {
//         setCount(count + 1);
//     }

 const [formUrl, setFormUrl] = useState('https://docs.google.com/forms/d/e/1FAIpQLSdfG0EK_3273i91na3BC_3W2_4TqL9T-H2t_vIsarX-V0Id2Q/viewform?embedded=true');
  const [resume, setResume] = useState(`John Doe
Full Stack Developer
john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe

Summary:
Highly skilled Full Stack Developer with 5+ years of experience in creating robust web applications using React, Node.js, and Python. Proven ability to work in fast-paced, agile environments.

Experience:
- Senior Developer at TechCorp (2020-Present): Led development of a major e-commerce platform.
- Software Engineer at Innovate LLC (2018-2020): Built and maintained client-facing dashboards.

Skills: JavaScript, React, Node.js, Python, SQL, AWS, Docker.`);


  const [scrapedQuestions, setScrapedQuestions] = useState([]);
  const [llmAnswers, setLlmAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const iframeRef = useRef(null);

  /**
   * MOCK LLM FUNCTION
   * In a real application, this would be an API call to a service like Google's Gemini API.
   * It takes the user's resume and a list of questions and returns answers.
   */
  const mockLLMCall = (resumeText, questions) => {
    console.log("--- Sending to Mock LLM ---");
    console.log("Resume:", resumeText.substring(0, 100) + "...");
    console.log("Questions:", questions);

    return new Promise(resolve => {
      setTimeout(() => {
        const answers = questions.map(q => {
          const lowerQ = q.toLowerCase();
          if (lowerQ.includes('name')) return 'John Doe';
          if (lowerQ.includes('email')) return 'john.doe@email.com';
          if (lowerQ.includes('experience') || lowerQ.includes('skills')) return 'I have over 5 years of experience in full-stack development, specializing in React, Node.js, and Python. My resume provides detailed project experience.';
          if (lowerQ.includes('why are you a good fit')) return 'My extensive experience in building scalable web applications with the exact technologies mentioned in the job description makes me a strong candidate.';
          return `[Generated answer for: ${q}]`;
        });
        console.log("--- Mock LLM Response ---", answers);
        resolve(answers);
      }, 1500); // Simulate network delay
    });
  };

  /**
   * Step 1: Scrape questions from the Google Form inside the iframe.
   */
  const handleScrapeAndSuggest = async () => {
    setIsLoading(true);
    setError('');
    setLlmAnswers([]);

    if (!iframeRef.current) {
      setError("Iframe not loaded yet.");
      setIsLoading(false);
      return;
    }

    try {
      // Access the document inside the iframe
      const iframeDocument = iframeRef.current.contentWindow.document;

      // Google Forms use specific class names. This is the fragile part.
      // '.M7eMe' is a common class for the container holding the question text.
      const questionElements = iframeDocument.querySelectorAll('.M7eMe');

      if (questionElements.length === 0) {
        setError("Could not find any questions. The form structure might have changed or it hasn't loaded properly.");
        setIsLoading(false);
        return;
      }

      const questions = Array.from(questionElements).map(el => el.textContent.trim());
      setScrapedQuestions(questions);

      // Step 2: Send questions to the LLM
      const answers = await mockLLMCall(resume, questions);
      setLlmAnswers(answers);

    } catch (e) {
      console.error("Scraping failed:", e);
      setError("Failed to scrape the form. This can happen due to cross-origin security policies if the site isn't Google Forms.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Step 3: Autofill the form with the generated answers.
   */
  const handleAutofill = () => {
    if (llmAnswers.length === 0) {
      setError("No answers to fill. Please generate answers first.");
      return;
    }
    setError('');

    try {
      const iframeDocument = iframeRef.current.contentWindow.document;

      // Find all text inputs and textareas
      const textInputs = iframeDocument.querySelectorAll('input[type="text"], textarea');
      
      let answerIndex = 0;
      textInputs.forEach(input => {
        // We fill them in the order they appear, matching the scraped question order.
        if (answerIndex < llmAnswers.length) {
          input.value = llmAnswers[answerIndex];
          // Dispatch an input event to make sure any framework listening (like React on the form side) recognizes the change.
          input.dispatchEvent(new Event('input', { bubbles: true }));
          answerIndex++;
        }
      });

      if (answerIndex === 0) {
        setError("Couldn't find any fillable text fields in the form.");
      }

    } catch (e) {
      console.error("Autofill failed:", e);
      setError("Failed to autofill the form.");
    }
  };


const [url, setUrl] = useState("https://www.indeed.com");
    return (
        // <>

        // <div> Hello World</div>
        // <div> {count}</div>
        // <button onClick={cmount}> click</button>
        // </>
     



 


    <div className="app-container">
      <div className="form-container">
        <div className="url-bar">
          <input
            type="text"
            value={formUrl}
            onChange={(e) => setFormUrl(e.target.value)}
            placeholder="Enter Google Form URL with `?embedded=true`"
          />
        </div>
        <iframe
          ref={iframeRef}
          src={formUrl}
          title="Job Application Form"
          sandbox="allow-scripts allow-same-origin allow-forms" // Important for security and functionality
        ></iframe>
      </div>

      <div className="sidebar">
        <h2>LLM Assistant</h2>
        <div className="control-panel">
          <label>Your Resume / Profile Data:</label>
          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            rows="10"
          />
          <button onClick={handleScrapeAndSuggest} disabled={isLoading}>
            {isLoading ? 'Generating...' : '1. Scrape & Generate Answers'}
          </button>
          <button onClick={handleAutofill} disabled={llmAnswers.length === 0}>
            2. Autofill Form
          </button>
          {error && <p className="error-message">{error}</p>}
        </div>

        <div className="results-panel">
          <h3>Generated Suggestions</h3>
          {llmAnswers.length > 0 ? (
            <ul>
              {scrapedQuestions.map((q, index) => (
                <li key={index}>
                  <strong>{q}</strong>
                  <p>{llmAnswers[index]}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>Generated answers will appear here.</p>
          )}
        </div>
      </div>
    </div>
 

    )

}