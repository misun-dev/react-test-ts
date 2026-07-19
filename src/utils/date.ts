export const getCurrentTime = () => {
    // 현재 시간 반환 함수
    return new Date().toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
    });
};