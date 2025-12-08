import React, { useState } from "react";
import axios from "axios";
import styled, { createGlobalStyle } from "styled-components";

// 전역 스타일
const GlobalStyle = createGlobalStyle`
  body {
    background-color: #f0f2f5;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
  }
`;

// 스타일드 컴포넌트
const Container = styled.div`
  width: 100%;
  max-width: 900px;
  background-color: white;
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  text-align: center;
  box-sizing: border-box;
`;

const Title = styled.h1`
  color: #333;
  margin-bottom: 30px;
  font-size: 2.5rem;
`;

const StyledTextarea = styled.textarea`
  width: 80%;
  height: 120px;
  padding: 15px;
  font-size: 18px;
  border: 2px solid #e0e0e0;
  border-radius: 15px;
  resize: none;
  outline: none;
  font-family: inherit;
  transition: border-color 0.3s;

  &:focus {
    border-color: #4caf50;
  }
`;

const Button = styled.button`
  display: block;
  margin: 20px auto;
  padding: 12px 40px;
  font-size: 18px;
  font-weight: bold;
  color: white;
  background-color: ${(props) => (props.disabled ? "#ccc" : "#4CAF50")};
  border: none;
  border-radius: 50px;
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  transition: all 0.2s;
  box-shadow: ${(props) =>
    props.disabled ? "none" : "0 4px 6px rgba(76, 175, 80, 0.3)"};

  &:hover {
    background-color: ${(props) => (props.disabled ? "#ccc" : "#43a047")};
    transform: ${(props) => (props.disabled ? "none" : "translateY(-2px)")};
  }
`;

const ResultsWrapper = styled.div`
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-top: 40px;

  /* 모바일 */
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const ResultBox = styled.div`
  flex: 1;
  background-color: #f9f9f9;
  padding: 25px;
  border-radius: 15px;
  border: 1px solid #eee;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const BoxTitle = styled.h3`
  margin-top: 0;
  color: #555;
  border-bottom: 2px solid #ddd;
  padding-bottom: 10px;
  width: 100%;
`;

const ResultText = styled.p`
  font-size: 1.1rem;
  line-height: 1.6;
  color: #333;
  width: 100%;
  word-break: break-word;
`;

// 메인
function App() {
  const [inputText, setInputText] = useState("");
  const [gptResult, setGptResult] = useState("");
  const [papagoResult, setPapagoResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const API_SERVER = "http://localhost:8080";

  const handleTranslate = async () => {
    if (!inputText) return;
    setIsLoading(true);

    try {
      const results = await Promise.allSettled([
        axios.post(`${API_SERVER}/api/chatgpt`, { text: inputText }),
        axios.post(`${API_SERVER}/api/translate/ko-to-en`, { text: inputText }),
      ]);

      const [gptRes, papagoRes] = results;

      // 1. ChatGPT 응답 처리 (성공)
      if (gptRes.status === "fulfilled") {
        setGptResult(gptRes.value.data.result);
      } else {
        // ChatGPT 실패
        console.warn("ChatGPT API Error:", gptRes.reason);
      }

      // 2. Papago 응답 처리
      if (papagoRes.status === "fulfilled") {
        const data = papagoRes.value.data;
        if (data.success) {
          setPapagoResult(data.translatedText);
        } else {
          setPapagoResult("번역 실패");
        }
      } else {
        console.error("Papago API Error:", papagoRes.reason);
        setPapagoResult("서버 통신 오류");
      }
    } catch (error) {
      console.error("Translation failed", error);
      alert("번역 실패! 서버를 확인해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <GlobalStyle />
      <Container>
        <Title>🤖 AI Translator 🦜</Title>

        <StyledTextarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="번역할 내용을 입력하세요."
        />

        <Button onClick={handleTranslate} disabled={isLoading}>
          {isLoading ? "번역 중..." : "번역하기"}
        </Button>

        <ResultsWrapper>
          <ResultBox>
            <BoxTitle>🤖 ChatGPT</BoxTitle>
            <ResultText>{gptResult || "결과 대기 중..."}</ResultText>
          </ResultBox>

          <ResultBox>
            <BoxTitle>🦜 Papago</BoxTitle>
            <ResultText>{papagoResult || "결과 대기 중..."}</ResultText>
          </ResultBox>
        </ResultsWrapper>
      </Container>
    </>
  );
}

export default App;
