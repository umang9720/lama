import React, { useEffect, useState } from "react";
import * as webllm from "@mlc-ai/web-llm";
import "./App.scss";

function App() {
  const [messages, setMessages] = useState([
    // {
    //   role: "assistant",
    //   content: "Welcome to the chat",
    // },
    // {
    //   role: "user",
    //   content: "Hello",
    // },
    // {
    //   role: "assistant",
    //   content: "How are you?",
    // },
    // {
    //   role: "user",
    //   content: "I am good",
    // },
  ]);
  const [engine, setEngine] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEngineReady, setIsEngineReady] = useState(false);

  useEffect(() => {
    const selectedModel = "TinyLlama-1.1B-Chat-v1.0-q4f32_1-MLC";
    webllm
      .CreateMLCEngine(selectedModel, {
        initProgressCallback: (initProgress) => {
          console.log("Progress:", initProgress);
        },
      })
      .then((engine) => {
        setEngine(engine);
        setIsEngineReady(true); // ✅ Ready to use
      })
      .catch((error) => {
        console.error("Error loading engine:", error);
      });
  }, []);

  async function sendMessagesToLLM() {
    if (!isEngineReady || !engine) {
      alert("Model is still loading. Please wait...");
      return;
    }

    const userMessage = {
      role: "user",
      content: input,
    };

    const tempMessages = [...messages, userMessage];
    setMessages(tempMessages);
    setInput("");
    setLoading(true);

    try {
      const reply = await engine.chat.completions.create({
        messages: tempMessages,
      });

      const newMessage = reply.choices[0].message.content;
      setMessages((prevMessages) => [
        ...prevMessages,
        { role: "assistant", content: newMessage },
      ]);
    } catch (error) {
      console.error("Error while chatting:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Error generating response." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!isEngineReady ? (
        <div className="loading-screen">
          <p>🧠 Loading AI model, please wait...</p>
        </div>
      ) : (
        <main>
          <section>
            <div className="conversation-area">
              {/* <h1>Chat with AI</h1> */}

              <div className="messages">
                {messages.map((message, index) => (
                  <div className={`message ${message.role}`} key={index}>
                    {message.content}
                  </div>
                ))}
                {loading && (
                  <div className="message assistant typing-indicator">
                    Assistant is typing...
                  </div>
                )}
              </div>
              <div className="input-area">
                <input
                  type="text"
                  placeholder="Type a message..."
                  onChange={(e) => setInput(e.target.value)}
                  value={input}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessagesToLLM();
                  }}
                  disabled={!isEngineReady || loading}
                />
                <button
                  onClick={sendMessagesToLLM}
                  disabled={!isEngineReady || loading || !input.trim()}
                >
                  {loading ? "Thinking..." : "Send"}
                </button>
              </div>
            </div>
          </section>
        </main>
      )}
    </>
  );
}

export default App;
