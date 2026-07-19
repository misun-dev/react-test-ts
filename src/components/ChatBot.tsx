import React, { useState, useRef, useEffect } from "react";
import { askAI } from "../api/openrouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./ChatBot.css";
import { useSelector, useDispatch } from "react-redux";
import { AppDispatch, RootState } from "../store";
import { addMessage, Message, resetChat, setLoading } from "../store/chatSlice";
import { getCurrentTime } from "../utils/date";

function ChatBot() {
  // Redux 전역 상태 관리(메세지 목록, 로딩 여부)
  const { messages, isLoading } = useSelector((state: RootState) => state.chat);
  const dispatch = useDispatch<AppDispatch>();

  // 지역 상태 관리 (입력 값, 복사된 ID)
  const [inputValue, setInputValue] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 메세지 초기화 함수
  const handleReset = () => {
    const ok = window.confirm("대화를 모두 삭제하시겠습니까?");

    if (ok) {
      dispatch(resetChat());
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
    if (!isLoading) {
      localStorage.setItem("chatMessages", JSON.stringify(messages));
    }
  }, [messages, isLoading]);

  // 메시지 전송 핸들러
  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // 사용자 메시지 화면에 추가
    const userMessage: Message = {
      id: crypto.randomUUID(),
      text: inputValue,
      sender: "user",
      time: getCurrentTime()
    };

    // 사용자 메시지 화면에 추가 및 로딩 시작
    dispatch(addMessage(userMessage));
    setInputValue("");
    dispatch(setLoading(true));

    try {
      const aiReply = await askAI(userMessage.text);

      dispatch(
        addMessage({
          id: crypto.randomUUID(),
          text: aiReply,
          sender: "ai",
          time: getCurrentTime(),
        })
      );
    } catch (error) {
      console.error(error);
      // 에러 메시지 추가
      dispatch(
        addMessage({
          id: crypto.randomUUID(),
          text: "오류가 발생했습니다. 다시 시도해 주세요.",
          sender: "ai",
          time: getCurrentTime(),
        })
      );
    } finally {
      dispatch(setLoading(false)); // 로딩 종료
    }
  };

  const handleCopy = async (
    id: string,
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