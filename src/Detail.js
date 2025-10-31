import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; 
import Header from './Header';

// ⚠️ 서버 URL 정의
const API_BASE_URL = 'http://localhost:4000/api';

// 가격 포맷 유틸리티
const formatPrice = (price) => {
    if (typeof price !== 'number' || isNaN(price)) return '0원';
    return price.toLocaleString('ko-KR') + '원';
};

// ----------------------------------------------------
// 📌 Detail 컴포넌트: 상품 상세 정보 표시 및 장바구니 추가 기능
// ----------------------------------------------------
function Detail() {
    const { id } = useParams(); // URL에서 상품 ID 가져오기
    const navigate = useNavigate(); 
    
    const [product, setProduct] = useState(null);
    const [selectedColor, setSelectedColor] = useState('white');
    const [selectedSize, setSelectedSize] = useState('S');
    const [quantity, setQuantity] = useState(1);
    const [totalPrice, setTotalPrice] = useState(0);
    const [mainImageSrc, setMainImageSrc] = useState(null);
    const [message, setMessage] = useState(''); // API 통신 결과를 사용자에게 보여줄 메시지

    // 1. 상품 상세 데이터 로딩 (서버 통신) 및 초기 이미지 설정
    useEffect(() => {
        // 초기 이미지 설정: ID에 따른 placeholder 이미지 사용
        setMainImageSrc(`https://placehold.co/600x600/333/fff?text=Product+${id}`);

        const fetchProductDetail = async () => {
            setMessage('상품 정보를 로드 중입니다...');
            try {
                // GET /api/products/:id 엔드포인트 사용
                const response = await fetch(`${API_BASE_URL}/products/${id}`);

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ message: `HTTP 오류! 상태: ${response.status}` }));
                    throw new Error(errorData.message || '상품 데이터를 찾을 수 없습니다.');
                }

                const foundProduct = await response.json();
                
                const basePrice = foundProduct.price; 
                // 가격 정보 확장 (기존 로직 유지)
                const detailProduct = {
                    ...foundProduct,
                    basePrice: basePrice,
                    brand: foundProduct.title ? foundProduct.title.split(' ')[0] + ' Brand' : 'Fashion Hub',
                    originalPrice: Math.round(basePrice * 1.25), 
                    discountRate: '20% 할인'
                };

                setProduct(detailProduct);
                setTotalPrice(basePrice); 
                setQuantity(1);
                setMessage(''); // 로드 성공

            } catch (error) {
                console.error('상품 데이터를 불러오는 중 오류 발생:', error);
                setProduct(null);
                setMessage('❌ 상품 정보를 불러오는 데 실패했습니다.');
                setTotalPrice(0);
            }
        };

        fetchProductDetail();
    }, [id]);

    // 2. 수량 변경 시 총 가격 재계산
    useEffect(() => {
        if (product) {
            const BASE_PRICE = product.basePrice;
            const safeQuantity = Math.max(1, quantity);
            const newTotalPrice = BASE_PRICE * safeQuantity;

            setTotalPrice(newTotalPrice);
            if (quantity !== safeQuantity) {
                setQuantity(safeQuantity);
            }
        }
    }, [quantity, product]);

    // 💡 이벤트 핸들러 (바인딩된 데이터 사용)
    const handleQuantityChange = (event) => {
        const value = parseInt(event.target.value, 10);
        setQuantity(value > 0 ? value : 1);
    };

    const handleThumbnailClick = (src) => {
        setMainImageSrc(src);
    };

    // 3. 장바구니 추가 로직 및 바로 구매 페이지 이동 로직 (서버 API 호출 - POST /api/cart)
    const handleActionClick = async (action) => {
        if (!product) return;
        
        const actionText = action === 'cart' ? '장바구니 담기' : '바로 구매';
        
        const itemToProcess = {
            productId: product.id,
            quantity: quantity,
            color: selectedColor, 
            size: selectedSize, 
            totalPrice: totalPrice, // 바로 구매 시 전달할 수 있도록 추가
            title: product.title // 바로 구매 시 전달할 수 있도록 추가
        };

        if (action === 'cart') {
            setMessage('장바구니에 상품을 추가 중입니다...');
            try {
                // POST /api/cart 엔드포인트 사용
                const response = await fetch(`${API_BASE_URL}/cart`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(itemToProcess),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || '장바구니 추가에 실패했습니다.');
                }

                setMessage(`✅ ${product.title} (${quantity}개)가 성공적으로 장바구니에 담겼습니다!`);
                
            } catch (error) {
                setMessage(`❌ 장바구니 추가 오류: ${error.message}`);
                console.error("장바구니 추가 오류:", error);
            }

        } else if (action === 'buy') {         
            setMessage('바로 구매 페이지로 이동 중...');            
            navigate('/order', {
                state: {
                    items: [itemToProcess],
                    totalAmount: totalPrice,
                    from: 'directBuy'
                }
            });
            // 바로 이동 후 메시지는 보이지 않게 됩니다.
        }
    };

    if (!product) {
        return (
            <div className="loading-state" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f8f8f8' }}>
                <p style={{ fontSize: '1.2em', color: '#333' }}>{message || '상품 정보를 로드 중입니다...'}</p>
            </div>
        );
    }

    // 데이터 바인딩을 위한 구조 분해 할당
    const { id: productId, title, brand, basePrice: BASE_PRICE, originalPrice: ORIGINAL_PRICE, discountRate: DISCOUNT_RATE } = product;
    
    // 5. 컴포넌트 렌더링 (상품 데이터 바인딩) - 제공된 CSS 클래스 적용
    return (
        <div>
            {/* ---------------------------------------------------- */}
            {/* 💡 CSS 스타일 삽입 (제공된 detail.css 내용) */}
            {/* ---------------------------------------------------- */}
            <style>
                {`
                /* 1. 기본 설정 및 헤더 */
                body {
                    font-family: Arial, sans-serif;
                    margin: 0;
                    padding: 0;
                    background-color: #f8f8f8;
                }

                .simple-header {
                    background-color: #fff;
                    border-bottom: 1px solid #eee;
                    padding: 20px;
                    text-align: center;
                }

                .simple-header h1 a {
                    text-decoration: none;
                    color: #333;
                }

                /* 2. 메인 컨테이너 */
                .detail-main {
                    max-width: 1200px;
                    margin: 40px auto;
                    padding: 20px;
                    background-color: #fff;
                    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                }

                /* 3. 상품 상세 섹션 (이미지 + 정보) */
                .product-detail-container {
                    display: flex; /* Flexbox로 이미지와 정보를 나란히 배치 */
                    gap: 40px;
                }

                .product-image-area {
                    flex: 1; /* 이미지 영역 */
                    max-width: 50%;
                }

                .product-info-area {
                    flex: 1; /* 정보 영역 */
                    max-width: 50%;
                    padding-top: 20px;
                }

                /* 4. 이미지 갤러리 */
                .main-image img {
                    width: 100%;
                    height: auto;
                    border: 1px solid #eee;
                }

                .thumbnail-images {
                    display: flex;
                    gap: 10px;
                    margin-top: 10px;
                }

                .thumbnail-images img {
                    width: 80px;
                    height: 80px;
                    cursor: pointer;
                    border: 1px solid #ccc;
                    transition: border 0.2s;
                }

                .thumbnail-images img:hover,
                .thumbnail-images img.active-thumbnail {
                    border: 2px solid #007bff; /* 활성화된 썸네일 강조 */
                }

                /* 5. 가격 정보 */
                .price-section {
                    margin: 15px 0;
                }

                .original-price {
                    text-decoration: line-through;
                    color: #999;
                    margin-right: 10px;
                    font-size: 1em;
                }

                .sale-price {
                    font-size: 1.8em;
                    color: #ff4500; /* 할인 가격 강조 */
                    font-weight: bold;
                    margin-right: 10px;
                }

                .discount-rate {
                    font-size: 1em;
                    color: #ff4500;
                }

                /* 6. 옵션 및 수량 */
                .option-group, .quantity-group {
                    display: flex;
                    align-items: center;
                    margin-bottom: 15px;
                }

                .option-group label, .quantity-group label {
                    width: 80px; /* 라벨 너비 고정 */
                    font-weight: bold;
                }

                .option-group select, .quantity-group input {
                    padding: 8px;
                    border: 1px solid #ccc;
                    border-radius: 4px;
                    font-size: 1em;
                }

                .quantity-group input[type="number"] {
                    width: 60px;
                    text-align: center;
                }

                /* 7. 총 가격 표시 */
                .total-price-display {
                    text-align: right;
                    margin: 20px 0;
                    font-size: 1.2em;
                    font-weight: bold;
                }

                #total-price {
                    color: #ff4500;
                    margin-left: 10px;
                }

                /* 8. 버튼 */
                .action-buttons {
                    display: flex;
                    gap: 10px;
                }

                .btn {
                    flex: 1;
                    padding: 15px;
                    border: none;
                    border-radius: 4px;
                    font-size: 1.1em;
                    cursor: pointer;
                    transition: background-color 0.2s;
                }

                .cart-btn {
                    background-color: #f1f1f1;
                    color: #333;
                    border: 1px solid #ccc;
                }

                .cart-btn:hover {
                    background-color: #e0e0e0;
                }

                .buy-btn {
                    background-color: #007bff;
                    color: white;
                }

                .buy-btn:hover {
                    background-color: #0056b3;
                }

                /* 9. 상세 정보 섹션 */
                .description-section {
                    margin-top: 50px;
                    padding-top: 20px;
                    border-top: 1px solid #eee;
                }

                /* 반응형 디자인 */
                @media (max-width: 768px) {
                    .product-detail-container {
                        flex-direction: column; /* 모바일에서는 세로로 쌓기 */
                    }
                    .product-image-area, .product-info-area {
                        max-width: 100%;
                    }
                    .action-buttons {
                        flex-direction: column;
                    }
                }
                `}
            </style>
            
            {/* <Header /> */}

            <main className="detail-main">
                
                {/* 메시지 표시 영역 (인라인 스타일 사용) */}
                <p 
                    style={{ 
                        marginBottom: '15px', 
                        textAlign: 'center', 
                        padding: '10px', 
                        borderRadius: '4px',
                        backgroundColor: message.startsWith('✅') ? '#d4edda' : message.startsWith('❌') ? '#f8d7da' : message ? '#cce5ff' : 'transparent',
                        color: message.startsWith('✅') ? '#155724' : message.startsWith('❌') ? '#721c24' : message ? '#004085' : 'transparent',
                        border: message ? '1px solid' : 'none',
                        display: message ? 'block' : 'none'
                    }}
                >
                    {message}
                </p>

                <section className="product-detail-container">
                    
                    {/* 이미지 영역 */}
                    <div className="product-image-area">
                        <div className="main-image">
                            <img 
                                src={mainImageSrc} 
                                alt={`${title} 메인 이미지`} 
                                onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/600x600/ccc/333?text=Image+Error`; }}
                            />
                        </div>
                        <div className="thumbnail-images">
                            {/* 임시 썸네일 */}
                            {[1, 2, 3].map(i => (
                                <img 
                                    key={i}
                                    src={`https://placehold.co/80x80/eee/333?text=T${i}`} 
                                    alt={`썸네일${i}`} 
                                    className={mainImageSrc.includes(`Image+${i}`) ? 'active-thumbnail' : ''}
                                    onClick={() => handleThumbnailClick(`https://placehold.co/600x600/333/fff?text=Product+${id}+Image+${i}`)} 
                                    onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/80x80/eee/333?text=T${i}`; }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* 상품 정보 영역 */}
                    <div className="product-info-area">
                        {/* 💡 상품 이름 및 ID 바인딩 */}
                        <h2 className="product-title">{title} (ID: {productId})</h2>
                        <p className="product-brand">브랜드: {brand}</p>

                        <div className="price-section">
                            {/* 💡 가격 정보 바인딩 */}
                            <span className="original-price">{formatPrice(ORIGINAL_PRICE)}</span>
                            <span className="sale-price">{formatPrice(BASE_PRICE)}</span>
                            <span className="discount-rate">{DISCOUNT_RATE}</span>
                        </div>

                        <hr />
                        
                        {/* 옵션 선택 */}
                        <div className="options-section">
                            <div className="option-group">
                                <label>색상:</label>
                                <select 
                                    value={selectedColor} 
                                    onChange={(e) => setSelectedColor(e.target.value)}
                                >
                                    <option value="white">화이트</option>
                                    <option value="black">블랙</option>
                                    <option value="navy">네이비</option>
                                </select>
                            </div>
                            <div className="option-group">
                                <label>사이즈:</label>
                                <select 
                                    value={selectedSize} 
                                    onChange={(e) => setSelectedSize(e.target.value)}
                                >
                                    <option value="S">S</option>
                                    <option value="M">M</option>
                                    <option value="L">L</option>
                                </select>
                            </div>
                            <div className="quantity-group">
                                <label>수량:</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={handleQuantityChange}
                                />
                            </div>
                        </div>

                        <div className="total-price-display">
                            총 상품 금액: <span id="total-price">{formatPrice(totalPrice)}</span>
                        </div>

                        <div className="action-buttons">
                            <button 
                                className="btn cart-btn" 
                                onClick={() => handleActionClick('cart')}
                            >
                                🛒 장바구니 담기
                            </button>
                            <button 
                                className="btn buy-btn" 
                                onClick={() => handleActionClick('buy')}
                            >
                                바로 구매
                            </button>
                        </div>
                    </div>
                </section>

                <section className="description-section">
                    <h3>상품 상세 정보</h3>
                    <p>상품명: **{title}**</p>
                    <p>이 상품은 **{brand}**에서 제작되었습니다.</p>
                    <p style={{ fontSize: '0.8em', color: '#666' }}>
                        (이 정보는 서버 API를 통해 {productId} ID로 불러온 데이터에 기반합니다.)
                    </p>
                </section>
            </main>

            <footer style={{ textAlign: 'center', padding: '15px', backgroundColor: '#333', color: 'white', marginTop: '40px' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <p>&copy; 2024 ShopName. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

export default Detail;