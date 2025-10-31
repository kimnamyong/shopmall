import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 서버의 기본 URL을 상수로 정의 (서버 포트 4000)
const API_BASE_URL = 'http://localhost:4000/api'; 

function Join() {
  // 폼 입력 값 상태 관리
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const navigate = useNavigate();
  // 유효성 검사 오류 메시지 상태 관리
  const [error, setError] = useState('');
  // 로딩 상태 관리 (요청 중 버튼 비활성화용)
  const [isLoading, setIsLoading] = useState(false);


  // 입력 필드 변경 핸들러
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // 입력 시 오류 메시지 초기화
    if (error) setError('');
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e) => {
    e.preventDefault(); // 페이지 새로고침 방지

    // 1. 클라이언트 측 유효성 검사
    if (formData.password !== formData.confirmPassword) {
      setError('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    if (formData.password.length < 2) { // 서버의 최소 길이 검사 기준으로 맞춤
      setError('비밀번호는 최소 2자 이상이어야 합니다.');
      return;
    }

    setError('');
    setIsLoading(true); // 로딩 시작

    // 2. 서버 통신 로직 구현 (POST /api/join)
    try {
        const response = await fetch(`${API_BASE_URL}/join`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: formData.name,
                email: formData.email,
                password: formData.password,
            }),
        });

        // 서버 응답이 성공 (201 Created)인 경우
        if (response.ok) {
            const data = await response.json();
            console.log('서버 응답 (성공):', data);
            
            alert(`🎉 ${data.user.name}님, 회원가입이 성공적으로 완료되었습니다!`);
            // 성공 시 로그인 페이지로 이동
            navigate('/login'); 

        } else {
            // 서버 응답이 실패 (예: 400 Bad Request, 409 Conflict)인 경우
            const errorData = await response.json();
            console.error('서버 응답 (실패):', errorData);
            setError(errorData.message || '회원가입 중 오류가 발생했습니다.');
        }

    } catch (err) {
        // 네트워크 오류 등 요청 자체가 실패한 경우
        console.error('네트워크 또는 기타 오류:', err);
        setError('서버 연결에 실패했습니다. 서버가 실행 중인지 확인해주세요.');
    } finally {
        setIsLoading(false); // 로딩 종료
    }
  };

  return (
    <div className="login-container">
      <h2>회원가입 환영합니다! 🎉</h2>

      {/* 폼 제출 핸들러 연결 */}
      <form className="login-form" onSubmit={handleSubmit} method="POST">

        {/* 이름 입력 */}
        <div className="input-group">
          <label htmlFor="name">이름</label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="이름을 입력해주세요"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        {/* 아이디 (이메일) 입력 */}
        <div className="input-group">
          <label htmlFor="email">아이디 (이메일)</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="사용할 이메일 주소를 입력해주세요"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        {/* 비밀번호 입력 */}
        <div className="input-group">
          <label htmlFor="password">비밀번호</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="비밀번호를 입력해주세요 (2자 이상)"
            value={formData.password}
            onChange={handleChange}
            required
            minLength="2"
          />
        </div>

        {/* 비밀번호 확인 입력 */}
        <div className="input-group">
          <label htmlFor="confirmPassword">비밀번호 확인</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            placeholder="비밀번호를 다시 한 번 입력해주세요"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            minLength="2"
          />
        </div>

        {/* 오류 메시지 표시 */}
        {error && <p style={{ color: 'red', fontSize: '0.9em', marginBottom: '15px' }}>🚨 {error}</p>}


        <button 
          type="submit" 
          className="login-btn" 
          disabled={isLoading} // 로딩 중 버튼 비활성화
        >
          {isLoading ? '가입 처리 중...' : '가입 완료'}
        </button>

      </form>

      <div className="extra-links">
        {/* React Router 사용 시 <Link to="/login">을 사용합니다. */}
        <a href="#" onClick={(e) => { e.preventDefault(); navigate("/login"); }}>로그인 페이지로 돌아가기</a>
      </div>
    </div>
  );
}

export default Join;