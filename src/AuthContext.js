// AuthContext.jsx 파일 (새로 생성해야 합니다)
import React, { createContext, useContext, useState, useMemo } from 'react';

// 1. Context 생성
const AuthContext = createContext(null);

// 2. 커스텀 훅: useAuth
export const useAuth = () => useContext(AuthContext);

// 3. Provider 컴포넌트: 전역 상태 관리 및 제공
export const AuthProvider = ({ children }) => {
    // localStorage에서 토큰을 읽어와 초기 로그인 상태를 설정합니다.
    const [userToken, setUserToken] = useState(localStorage.getItem('userToken'));
    // 사용자 정보 (선택 사항, 필요시 추가)
    const [user, setUser] = useState(null); 

    // 토큰의 유무로 로그인 상태를 판단합니다.
    const isLoggedIn = useMemo(() => !!userToken, [userToken]);
    
    // [로그인]: 토큰을 저장하고 전역 상태를 업데이트합니다.
    const login = (token, userData) => {
        localStorage.setItem('userToken', token);
        setUserToken(token);
        setUser(userData); // 사용자 정보 업데이트
    };
    
    // [로그아웃]: 토큰을 제거하고 전역 상태를 null로 만듭니다.
    const logout = () => {
        localStorage.removeItem('userToken');
        setUserToken(null);
        setUser(null);
    };

    const value = {
        isLoggedIn, // Header에서 사용
        user,
        login,      // Login에서 사용
        logout,     // Header에서 사용
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 📌 사용 방법: App.jsx 또는 최상위 컴포넌트를 <AuthProvider>로 감싸주세요.