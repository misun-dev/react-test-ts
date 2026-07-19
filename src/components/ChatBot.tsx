import React, { useState, useRef, useEffect } from "react";
import { askAI } from "../api/openrouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./ChatBot.css";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai";
  time: string;
}

function ChatBot() {
  // 현재 시간을 "HH:MM" 형식으로 반환하는 함수
  const getCurrentTime = () => {
    return new Date().toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // 메세지 초기값 설정(초기 상태 상수 분리)
  const INITIAL_MESSAGES: Message[] = [
    {
      id: 1,
      text: "안녕하세요! 무엇을 도와드릴까요?",
      sender: "ai",
      time: getCurrentTime(),
    },
  ];

  // 상태 관리(메세지 목록, 입력 값, 로딩 여부, 복사된 ID)
  const [messages, setMessages] = useState<Message[]>(() => {
    // 로컬 스토리지에서 이전 대화 불러오기
    const saved = localStorage.getItem("chatMessages");

    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        console.error("저장된 데이터를 읽을 수 없습니다.");
      }
    }

    return INITIAL_MESSAGES;
  });
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // 메세지 초기화 함수
  const handleReset = () => {
    const ok = window.confirm("대화를 모두 삭제하시겠습니까?");

    if (ok) {
      localStorage.removeItem("chatMessages");
      setMessages(INITIAL_MESSAGES);
    }
  };

  // 자동 스크롤
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // 로컬 스토리지에 메세지 저장
  useEffect(() => {
    localStorage.setItem(
      "chatMessages",
      JSON.stringify(messages)
    );
  }, [messages]);

  // 메시지 전송 핸들러
  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // 사용자 메시지 화면에 추가
    const userMessage: Message = {
      id: Date.now(),
      text: inputValue,
      sender: "user",
      time: getCurrentTime()
    };

    setMessages((prev) => [...prev, userMessage]);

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
          time: getCurrentTime(),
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
          time: getCurrentTime(),
        },
      ]);
    }
  };

  const handleCopy = async (
    id: number,
    text: string
  ) => {
    try {
      await navigator.clipboard.writeText(text);

      setCopiedId(id);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);

    } catch {
      alert("복사에 실패했습니다.");
    }
  };

  return (
    <div className="chat-container">
      {/* 챗봇 헤더 */}
      <div className="chat-header">
        <h3>AI Assistant</h3>
        <button onClick={handleReset}>
          초기화
        </button>
      </div>

      {/* 메시지 창 */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-wrapper ${msg.sender}`}>
            <div className="message-content">
              <div className={`message-time ${msg.sender}`}>
                <div className="message-bubble-wrapper">
                  <div className="message-bubble">
                    {msg.sender === "ai" ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.text}
                      </ReactMarkdown>
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
                <div className="message-footer">
                  <div className="message-time">
                    {msg.time}
                  </div>

                  {msg.sender === "ai" && (
                    <button
                      className="copy-button"
                      title="복사"
                      onClick={() => handleCopy(msg.id, msg.text)}
                    >
                      {copiedId === msg.id ? "✅" : "📋"}
                    </button>
                  )}
                </div>
              </div>
            </div>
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