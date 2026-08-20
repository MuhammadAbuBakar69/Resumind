import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePuterStore } from "~/lib/puter";
import type { Feedback, ResumeData } from "~/types";

type ChatMessage = { role: "user" | "assistant"; content: string };

type ResumeAIAgentProps = {
  resume: ResumeData;
  feedback: Feedback;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => any;
    webkitSpeechRecognition?: new () => any;
  }
}

const ResumeAIAgent = ({ resume, feedback }: ResumeAIAgentProps) => {
  const { ai, puterReady } = usePuterStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Your ATS score is ${feedback.overallScore}/100. Ask me what to improve first, which keywords to add, or how to rewrite a section for ${resume.jobTitle || "your target role"}.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    window.speechSynthesis?.cancel();
  }, []);

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setVoiceError("Voice playback is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    setVoiceError("");
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError("Voice input is not supported in this browser. You can still use text chat.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => setInput(event.results[0][0].transcript);
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceError("Microphone input was not available. Check browser permission and try again.");
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const sendMessage = async (event?: FormEvent) => {
    event?.preventDefault();
    const question = input.trim();
    if (!question || isThinking || !puterReady) return;

    const nextMessages = [...messages, { role: "user" as const, content: question }];
    setMessages(nextMessages);
    setInput("");
    setIsThinking(true);
    setVoiceError("");

    try {
      const prompt = `You are Resume Tutor, a practical ATS and career coach. Answer only from the candidate profile below. Be specific and actionable. For a score improvement question, prioritize the highest-impact changes, give example keywords only when they match the target role, and explain where each keyword belongs. Never invent experience or claim the candidate has a skill they do not show. Keep the answer under 180 words and use short headings or bullets when helpful.

CANDIDATE PROFILE:
Target role: ${resume.jobTitle || "Not provided"}
Company: ${resume.companyName || "Not provided"}
Job description: ${resume.jobDescription || "Not provided"}
Overall score: ${feedback.overallScore}/100
ATS score: ${feedback.ATS.score}/100
ATS feedback: ${JSON.stringify(feedback.ATS.tips)}
Content feedback: ${JSON.stringify(feedback.content.tips)}
Skills feedback: ${JSON.stringify(feedback.skills.tips)}
Structure feedback: ${JSON.stringify(feedback.structure.tips)}

USER QUESTION: ${question}`;
      const response = await ai.chat(prompt);
      const content = typeof response?.message?.content === "string"
        ? response.message.content
        : Array.isArray(response?.message?.content)
          ? response.message.content.map((part: any) => part.text || "").join(" ")
          : "";
      if (!content.trim()) throw new Error("The AI returned an empty response.");

      setMessages([...nextMessages, { role: "assistant", content: content.trim() }]);
      speak(content.trim());
    } catch (error) {
      setVoiceError(error instanceof Error ? error.message : "The tutor could not answer right now.");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <section className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-lg md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Resume Tutor</span>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">Talk through your score</h2>
          <p className="mt-2 text-gray-600">Ask about keywords, bullet points, ATS structure, or your next improvement.</p>
        </div>
        <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-center"><strong className="block text-2xl text-indigo-700">{feedback.overallScore}</strong><span className="text-xs text-gray-600">overall score</span></div>
      </div>

      <div className="mt-6 max-h-80 space-y-3 overflow-y-auto rounded-2xl bg-gray-50 p-4" aria-live="polite">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "bg-indigo-600 text-white" : "bg-white text-gray-700 shadow-sm"}`}>
              {message.content}
              {message.role === "assistant" && index === messages.length - 1 && <button type="button" onClick={() => speak(message.content)} className="ml-3 text-xs font-semibold text-indigo-600" title="Read this answer aloud">{isSpeaking ? "Stop voice" : "Read aloud"}</button>}
            </div>
          </div>
        ))}
        {isThinking && <p className="text-sm text-gray-500">Resume Tutor is thinking...</p>}
      </div>

      <form onSubmit={sendMessage} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="How can I raise my ATS score from 60?" className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none ring-indigo-500 focus:ring-2" disabled={isThinking || !puterReady} />
        <button type="button" onClick={toggleListening} className={`rounded-xl px-4 py-3 font-semibold ${isListening ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"}`} title="Ask with your microphone">{isListening ? "Stop mic" : "Use mic"}</button>
        <button type="submit" disabled={!input.trim() || isThinking || !puterReady} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Ask Tutor</button>
      </form>
      {voiceError && <p className="mt-3 text-sm text-red-600">{voiceError}</p>}
      {!puterReady && <p className="mt-3 text-sm text-gray-500">Connecting to the AI service...</p>}
    </section>
  );
};

export default ResumeAIAgent;
