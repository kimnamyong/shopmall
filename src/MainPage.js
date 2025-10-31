import React, { useState ,useEffect} from 'react';
import { Link } from 'react-router-dom';
// Swiper 컴포넌트 및 모듈 가져오기
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';

// Swiper 필수 스타일 가져오기
import 'swiper/css';
import 'swiper/css/pagination';

import './css/MainPage.css'; // 페이지 커스텀 스타일
import Header from './Header';
import ProductCard from './ProductCard';
import Footer from './Footer';

// --- 메인 컴포넌트: 전체 페이지 ---
const MainPage = () => {

  // 슬라이드 데이터 정의
  const slides = [
    { id: 1, title: '지금 최대 50% 할인!', text: '오늘의 특가 상품을 놓치지 마세요.' },
    { id: 2, title: '🎁 신규 가입 혜택', text: '첫 구매 시 10% 추가 할인 쿠폰 제공!' },
    { id: 3, title: '🔥 인기 상품 재입고', text: '베스트셀러 아이템을 다시 만나보세요.' },
  ];
  // 1. useState로 상품 데이터를 관리
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true); // 로딩 상태 관리

  // 2. useEffect로 컴포넌트 마운트 시 데이터 가져오기
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // 서버의 API 엔드포인트로 요청
        const response = await fetch('http://localhost:4000/api/products');
        if (!response.ok) {
          throw new Error('네트워크 응답 오류');
        }
        const data = await response.json();
        setProducts(data); // 가져온 데이터로 상태 업데이트
      } catch (error) {
        console.error('데이터 가져오기 실패:', error);
      } finally {
        setLoading(false); // 로딩 완료
      }
    };
    fetchProducts();
  }, []); // 빈 배열: 컴포넌트가 마운트될 때 한 번만 실행


  if (loading) {
    return <p>상품 데이터를 불러오는 중입니다...</p>;
  }

  
  return (
    <>
      {/* <Header /> */}

      {/* ⭐️ Swiper.js를 사용한 이미지 슬라이더 구현 ⭐️ */}
      <section className="image-slider-wrapper">
        <Swiper
          // Swiper 모듈 설정
          modules={[Pagination, Autoplay]}
          spaceBetween={0}
          slidesPerView={1}
          loop={true}            // 반복 재생
          autoplay={{           // 자동 재생 설정
            delay: 3000,         // 3초 간격
            disableOnInteraction: false,
          }}
          // 페이지네이션 (점 모양 인디케이터) 설정
          pagination={{ clickable: true }}
          className="image-slider" // 기존 CSS 클래스 재사용 (스타일링 필요)
        >
          {slides.map((slide) => (
            // 각 슬라이드 요소를 SwiperSlide 컴포넌트로 렌더링
            <SwiperSlide key={slide.id}>
              <div className="slider-content">
                <h2>{slide.title}</h2>
                <p>{slide.text}</p>
              </div>
              {/* 여기에 배경 이미지 또는 콘텐츠를 추가합니다. */}
            </SwiperSlide>
          ))}
        </Swiper>
      </section>
      {/* ------------------------------------------- */}

      <main>
        <h2>베스트 상품</h2>
        <section className="product-grid">
          {/* 배열 map 함수를 사용하여 상품 목록 렌더링 */}
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      </main>

      <Footer />
    </>
  );
};

export default MainPage;