// App.js (예시)

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainPage from './MainPage'; // MainPage 컴포넌트 경로
import Detail from './Detail';     // Detail 컴포넌트 경로
import Login from './Login';
import Admin from './Admin';
import Header from './Header';

import Cart from './Cart';
import Join from './Join';
import Order from './Order';

// 💡 1. AuthProvider import
import { AuthProvider } from './AuthContext'; // AuthContext.jsx 파일에서 가져옵니다.

function App() {
  return (
    // 💡 2. <AuthProvider>로 전체 라우팅 구조를 감싸서 전역 상태를 활성화합니다.
    <AuthProvider>
      <Router>
        {/* Header는 라우트가 바뀌어도 유지되어야 하므로 Routes 바깥에 위치합니다. */}
        <Header />

        <main>
          <Routes>
            {/* 메인 페이지 (슬래시 경로) */}
            <Route path="/" element={<MainPage />} />

            {/* 상품 상세 페이지 (파라미터 포함) */}
            <Route path="/detail/:id" element={<Detail />} />

            {/* 사용자 관련 페이지 */}
            <Route path="/login" element={<Login />} />
            <Route path="/join" element={<Join />} />

            {/* 인증/접근 권한이 필요한 페이지 */}
            <Route path="/cart" element={<Cart />} />
            <Route path="/order" element={<Order />} />
            <Route path="/admin" element={<Admin />} />

            {/* 필요하다면 404 Not Found 페이지도 추가할 수 있습니다. */}
          </Routes>
        </main>
      </Router>
    </AuthProvider>
    // 💡 이제 Header와 Login을 포함한 모든 하위 컴포넌트에서 useAuth()를 사용할 수 있습니다.
  );
}

export default App;