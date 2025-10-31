import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
// 💡 Auth Context에서 useAuth 훅을 가져옵니다. (경로 수정 필요)
import { useAuth } from './AuthContext'; 

// --- 서브 컴포넌트: 헤더 ---
const Header = () => {
    const navigate = useNavigate(); 
    
    // 💡 1. useAuth 훅을 사용하여 전역 상태와 함수를 가져옵니다.
    // 로컬 상태인 isLoggedIn을 제거하고 전역 상태를 사용합니다.
    const { isLoggedIn, logout } = useAuth(); 

    // 햄버거 메뉴 상태 관리 (기존과 동일)
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };
    
    // 로그인 페이지로 이동
    const handleLoginClick = () => {
        navigate('/login'); 
    };

    // 💡 2. 로그아웃 버튼 클릭 핸들러: 전역 logout 함수 호출
    const handleLogoutClick = () => {
        logout(); // Context에 정의된 로그아웃 처리 실행 (토큰 삭제, 상태 갱신)
        alert('로그아웃 되었습니다.'); 
        navigate('/'); // 메인 페이지로 이동
    };

    // 관리자 페이지로 이동하는 핸들러 함수
    const handleAdminClick = () => {
        navigate('/admin'); 
    };
    
    // 장바구니 페이지로 이동하는 핸들러 함수
    const handleCartClick = () => {
        navigate('/cart'); 
    };

    return (
        <header>
            <div className="logo">
                <h1><a href="#" onClick={() => navigate('/')}>와싸다쇼핑몰</a></h1>
            </div>

            <button className="hamburger-menu" onClick={toggleMenu}>
                &#9776;
            </button>

            <nav className={`user-actions ${isMenuOpen ? 'active' : ''}`}>
                
                {/* 💡 조건부 렌더링: 전역 isLoggedIn 값에 따라 버튼을 전환합니다. */}
                {isLoggedIn ? (
                    // 🟢 로그인 상태일 때: 로그아웃 버튼 렌더링
                    <button 
                        className="btn logout-btn" 
                        onClick={handleLogoutClick} 
                    >
                        로그아웃
                    </button>
                ) : (
                    // 🔴 로그아웃 상태일 때: 로그인 버튼 렌더링
                    <button 
                        className="btn login-btn" 
                        onClick={handleLoginClick} 
                    >
                        로그인
                    </button>
                )}
                
                {/* 관리자 및 장바구니는 그대로 유지 */}
                <button 
                    className="btn admin-btn" 
                    onClick={handleAdminClick} 
                >
                    관리자
                </button>
                <button 
                    className="btn cart-btn" 
                    onClick={handleCartClick} 
                >
                    🛒 장바구니
                </button>
            </nav>
        </header>
    );
};

export default Header;