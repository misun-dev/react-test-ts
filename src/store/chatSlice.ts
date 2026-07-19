import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { getCurrentTime } from "../utils/date";

export interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  time: string;
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
}


// 초기 메시지 설정 함수
const getInitialMessages = (): Message[] => [
  {
    id: "welcome-msg",
    text: "안녕하세요! 무엇을 도와드릴까요?",
    sender: "ai",
    time: getCurrentTime(),
  },
];

// Local Storage에서 초기 데이터 불러오기
const loadSavedMessages = (): Message[] => {
  const saved = localStorage.getItem("chatMessages");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      console.error("저장된 대화 데이터를 읽을 수 없습니다.");
    }
  }
  return getInitialMessages();
};

const initialState: ChatState = {
  messages: loadSavedMessages(),
  isLoading: false,
};

export const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    // 1. 유저가 메시지를 보냈을 때 호출
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
    },
    // 2. AI API 호출 시작할 때 로딩 상태 변경
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    // 3. 대화 내역 전체 초기화
    resetChat: (state) => {
      state.messages = getInitialMessages();
      localStorage.removeItem("chatMessages");
    },
  },
});

export const { addMessage, setLoading, resetChat } = chatSlice.actions;
export default chatSlice.reducer;