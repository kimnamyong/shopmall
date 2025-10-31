import React, { useState } from 'react';
// ⭐️ React Router의 Link와 useNavigate를 가져옵니다. ⭐️
import { Link, useNavigate } from 'react-router-dom'; 

import './css/login.css'; 
// 💡 Auth Context에서 useAuth 훅을 가져옵니다. (경로 수정 필요)
import { useAuth } from './AuthContext'; 

// 서버의 기본 URL을 상수로 정의 (서버 포트 4000)
const API_BASE_URL = 'http://localhost:4000/api'; 

const Login = () => {
    // 상태 관리 (로컬 폼 데이터 및 에러 상태는 유지)
    const [formData, setFormData] = useState({
        username: '', 
        password: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    // 💡 1. useAuth 훅을 사용하여 전역 로그인 함수를 가져옵니다.
    const { login } = useAuth(); 

    // 입력 필드 변경 핸들러 (기존과 동일)
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        if (error) setError('');
    };

    // 폼 제출 핸들러 (로그인 로직)
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        setError('');
        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            // 서버 응답 처리
            if (response.ok) { // 200 OK
                const data = await response.json();
                console.log('로그인 성공:', data);

                // 💡 2. localStorage.setItem 대신 전역 Context의 login 함수를 호출합니다.
                // 이 함수가 토큰을 저장하고 모든 컴포넌트의 상태를 갱신합니다.
                login(data.token, data.user); 
                
                alert(`${data.user.name}님, 환영합니다!`);
                // 3. 메인 페이지로 이동
                navigate('/'); 

            } else {
                // 401 Unauthorized 등 로그인 실패 응답
                const errorData = await response.json();
                console.error('로그인 실패 응답:', errorData);
                setError(errorData.message || '로그인에 실패했습니다. 다시 시도해 주세요.');
            }

        } catch (err) {
            // 네트워크 오류 등 요청 자체의 실패
            console.error('네트워크 오류:', err);
            setError('서버 연결에 실패했습니다. 네트워크 상태를 확인해 주세요.');
        } finally {
            setIsLoading(false); // 로딩 종료
        }
    };

  return (
    <div className="login-container">
      <h2>회원 로그인 🔒</h2>

      <form className="login-form" onSubmit={handleSubmit}>
            {/* ... (입력 필드 및 JSX는 기존과 동일) ... */}
            <div className="input-group">
                <label htmlFor="username">아이디 (이메일)</label>
                <input
                    type="text"
                    id="username"
                    name="username"
                    placeholder="아이디를 입력해주세요"
                    value={formData.username}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className="input-group">
                <label htmlFor="password">비밀번호</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    placeholder="비밀번호를 입력해주세요"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />
            </div>
            {error && <p style={{ color: 'red', fontSize: '0.9em', marginBottom: '15px' }}>🚨 {error}</p>}
            <button 
                type="submit" 
                className="login-btn"
                disabled={isLoading} 
            >
                {isLoading ? '로그인 처리 중...' : '로그인'}
            </button>
      </form>
      <div className="extra-links">
        <Link to="/find-account">아이디 / 비밀번호 찾기</Link>
        <span>|</span>
        <Link to="/join">회원가입</Link> 
      </div>
    </div>
  );
};

export default Login;