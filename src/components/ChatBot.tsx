import React, { useState, useRef, useEffect } from "react";
// import { askGemini } from "../api/gemini";
import { askAI } from "../api/openrouter";
import "./ChatBot.css";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai";
}

function ChatBot() {
  // 1. 메시지 목록 상태 관리 (초기 환영 인사)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "안녕하세요! 무엇을 도와드릴까요?",
      sender: "ai",
    },
  ]);

  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false); // AI 로딩 상태

  // 자동 스크롤을 위한 Ref
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // 2. [UX 디테일] 새 메시지가 추가될 때마다 자동으로 스크롤을 맨 아래로 이동
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]); // 메시지나 로딩 상태가 바뀔 때 실행

  // 3. 메시지 전송 핸들러
  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // 1. 유저 메시지 화면에 추가
    const userMessage: Message = { id: Date.now(), text: inputValue, sender: "user" };
    
    setMessages((prev) => [ ...prev, userMessage ]);

    setInputValue("");
    setIsLoading(true); // 로딩 애니메이션 시작

    try {
      const aiReply = await askAI(userMessage.text);

      setIsLoading(false);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: aiReply,
          sender: "ai",
        },
      ]);

    } catch (error) {
      console.error(error);
      setIsLoading(false);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: "오류가 발생했습니다. 다시 시도해 주세요.",
          sender: "ai",
        },
      ]);
    }
  };

  return (
    <div className="chat-container">
      {/* 챗봇 헤더 */}
      <div className="chat-header">
        <h3>AI Assistant</h3>
      </div>

      {/* 메시지 창 */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-wrapper ${msg.sender}`}>
            <div className="message-bubble">{msg.text}</div>
          </div>
        ))}

        {/* AI가 생각 중일 때 보여주는 로딩 UI */}
        {isLoading && (
          <div className="message-wrapper ai">
            <div className="message-bubble loading-bubble">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
          </div>
        )}

        {/* 자동 스크롤 앵커 */}
        <div ref={messagesEndRef} />
      </div>

      {/* 입력 창 */}
      <form onSubmit={handleSend} className="chat-input-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
          placeholder="메시지를 입력하세요..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>전송</button>
      </form>
    </div>
  );
}

export default ChatBot;