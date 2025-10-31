import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/cart.css';
// ----------------------------------------------------
// 💡 유틸리티 함수 및 초기 데이터 정의 (생략)
// ----------------------------------------------------
// 가격 포맷팅 유틸리티
const formatPrice = (price) => {
    if (typeof price !== 'number' || isNaN(price)) return '0원';
    return price.toLocaleString('ko-KR') + '원';
};

// 초기 장바구니 상품 목록 (ID는 고유해야 합니다)

const INITIAL_CART_ITEMS = [];
const DELIVERY_FEE = 3000;
const FREE_DELIVERY_THRESHOLD = 50000; // 5만원 이상 무료 배송

// ----------------------------------------------------

const API_BASE_URL = 'http://localhost:4000/api';

function Cart() {

    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState(null); // API 통신 오류 상태

    // 1. 상태 관리
    const [cartItems, setCartItems] = useState(INITIAL_CART_ITEMS);

    // 모든 상품이 체크되었는지 확인
    const isAllChecked = cartItems.every(item => item.checked);

    // 2. 계산 로직 (useMemo를 사용하여 성능 최적화)
    const { subtotal, total, deliveryFee } = useMemo(() => {
        let calculatedSubtotal = 0;

        // 체크된 상품들의 총 금액만 계산
        cartItems.forEach(item => {
            if (item.checked) {
                // unitPrice와 quantity가 숫자인지 확인 (API 데이터 문제 방지)
                const unitPrice = parseFloat(item.price) || 0;
                const quantity = parseInt(item.quantity, 10) || 0;
                calculatedSubtotal += unitPrice * quantity;
            }
        });

        // 배송비 계산 (무료 배송 조건 50,000원 적용)
        let calculatedDeliveryFee = 0; // 초기값 0

        if (calculatedSubtotal > 0) {
            // 체크된 상품 금액이 5만원 이상이면 0원, 미만이면 DELIVERY_FEE
            calculatedDeliveryFee = calculatedSubtotal >= FREE_DELIVERY_THRESHOLD
                ? 0
                : DELIVERY_FEE;
        }
        return {
            subtotal: calculatedSubtotal,
            total: calculatedSubtotal + calculatedDeliveryFee,

            deliveryFee: calculatedDeliveryFee

        };

    }, [cartItems]); // cartItems가 변경될 때만 재계산


    // 3. 이벤트 핸들러 (생략)
    // 체크박스 핸들러 (개별 상품)
    const handleCheckChange = (id) => {
        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === id ? { ...item, checked: !item.checked } : item
            )
        );
    };

    // 전체 선택/해제 핸들러
    const handleCheckAll = () => {
        const newCheckedState = !isAllChecked; // 현재 상태의 반대로 설정
        setCartItems(prevItems =>
            prevItems.map(item => ({ ...item, checked: newCheckedState }))
        );
    };

    // 수량 변경 핸들러
    const handleQuantityChange = (id, e) => {
        const newQuantity = Math.max(1, parseInt(e.target.value, 10) || 1); // 최소 1
        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === id ? { ...item, quantity: newQuantity } : item

            )

        );

    };

    // 상품 삭제 핸들러
    const handleDeleteItem = (id) => {
        if (window.confirm('선택한 상품을 장바구니에서 삭제하시겠습니까?')) {
            setCartItems(prevItems => prevItems.filter(item => item.id !== id));
        }
    };

    // 선택 상품 주문하기 핸들러
    const handleOrderClick = () => {
        const selectedItems = cartItems.filter(item => item.checked);

        if (selectedItems.length === 0) {
            alert('주문할 상품을 1개 이상 선택해 주세요.');
            return;
        }

        // 실제로는 선택된 상품 데이터와 함께 주문 페이지로 이동해야 합니다.
        navigate('/order', { state: { items: selectedItems, subtotal, total } });
    };

    // 장바구니 데이터 불러오기
    const fetchCartItems = useCallback(async () => {
        setLoading(true);
        setApiError(null);
        try {
            const response = await fetch(`${API_BASE_URL}/cart`);
            if (!response.ok) {
                throw new Error(`HTTP 오류! 상태 코드: ${response.status}`);
            }
            const data = await response.json();

            // 서버에서 받은 데이터에 클라이언트 전용 'checked' 상태를 추가
            setCartItems(prevItems => {
                return data.map(serverItem => {
                    const existingItem = prevItems.find(p => p.productId === serverItem.productId);
                    return {
                        ...serverItem,
                        // 서버 응답에는 ID가 없으므로 productId를 고유 ID로 사용
                        id: serverItem.productId,
                        // 새 상품은 기본 체크, 기존 상품은 기존 상태 유지
                        checked: existingItem ? existingItem.checked : true
                    };
                });
            });
        } catch (error) {
            console.error("장바구니 로드 실패:", error);
            setApiError(`서버 연결 오류: ${error.message}. (Node.js 서버가 ${API_BASE_URL}에서 실행 중인지 확인해 주세요.)`);
        } finally {
            setLoading(false);
        }
    }, []);

    // 3. 초기 로드
    useEffect(() => {
        fetchCartItems();
    }, [fetchCartItems]);


    // 로딩 중 표시
    if (loading) {

        return (
            <main className="cart-main">
                <h2>🛒 나의 장바구니</h2>
                <p className="loading-message">장바구니 상품 목록을 불러오는 중입니다... 🔄</p>
            </main>
        );
    }


    // API 오류 표시
    if (apiError) {
        return (
            <main className="cart-main">
                <h2>🛒 나의 장바구니</h2>
                <p className="error-message" style={{ color: 'red', fontWeight: 'bold' }}>
                    🚨 오류 발생: {apiError}
                </p>
                <div className="order-actions">
                    <button className="btn-continue" onClick={fetchCartItems}>다시 시도</button>
                    <button className="btn-continue" onClick={() => navigate('/')}>쇼핑 계속하기</button>
                </div>
            </main>
        );
    }

    // 장바구니가 비어있는 경우
    if (cartItems.length === 0) {
        return (
            <>
                <header className="simple-header"><h1><a href="#" onClick={() => navigate('/')}>ShopName</a></h1></header>
                
                <main className="cart-main">
                    <h2>🛒 나의 장바구니</h2>
                    <p className="empty-cart-message">장바구니에 담긴 상품이 없습니다. 😭</p>
                    <div className="order-actions">
                        <button className="btn-continue" onClick={() => navigate('/')}>쇼핑 계속하기</button>
                    </div>
                </main>
                <footer><p>&copy; 2025 ShopName. All rights reserved.</p></footer>
            </>
        );
    }


    return (
        <>
            <header className="simple-header">
                <h1><a href="#" onClick={() => navigate('/')}>ShopName</a></h1>
            </header>

            <main className="cart-main">
                <h2>🛒 나의 장바구니</h2>

                <section className="cart-items">
                    <table className="cart-table">
                        <thead>
                            <tr>
                                <th className="col-check">
                                    {/* 💡 전체 선택/해제 체크박스 */}
                                    <input

                                        type="checkbox"

                                        id="check-all"

                                        checked={isAllChecked}

                                        onChange={handleCheckAll}

                                    />

                                </th>

                                <th className="col-info" colSpan="2">상품 정보</th>

                                <th className="col-qty">수량</th>

                                <th className="col-price">상품 금액</th>

                                <th className="col-manage">관리</th>

                            </tr>

                        </thead>

                        <tbody>

                            {/* 💡 장바구니 상품 목록 동적 렌더링 */}

                            {cartItems.map(item => (

                                <tr key={item.id} className="cart-item">

                                    <td className="col-check">
                                        <input
                                            type="checkbox"
                                            checked={item.checked}
                                            onChange={() => handleCheckChange(item.id)}
                                        />
                                    </td>

                                    <td className="col-thumb">
                                        <img src={item.imageUrl} alt={`${item.name} 썸네일`} />
                                    </td>

                                    <td className="col-info">
                                        <p className="item-name">{item.name}</p>
                                        <p className="unit-price-mobile">{formatPrice(item.price)}</p>
                                    </td>

                                    <td className="col-qty">

                                        <input
                                            type="number"
                                            value={item.quantity}
                                            min="1"
                                            className="item-qty"
                                            onChange={(e) => handleQuantityChange(item.id, e)}
                                        />
                                    </td>

                                    <td className="col-price">
                                        {/* 💡 상품별 총 금액 */}
                                        <span className="item-total-price">{formatPrice(item.price * item.quantity)}</span>
                                        <p className="unit-price">({formatPrice(item.unitPrice)}/개)</p>
                                    </td>
                                    <td className="col-manage">
                                        <button className="btn-delete" onClick={() => handleDeleteItem(item.id)}>삭제</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <section className="cart-summary">
                    <div className="summary-box">
                        <div className="summary-line">
                            <span>총 상품 금액</span>
                            <span className="summary-value">{formatPrice(subtotal)}</span>
                        </div>

                        <div className="summary-line">
                            <span>배송비</span>
                            {/* 💡 배송비 계산 결과 반영: 0원일 경우 '무료' 표시 */}
                            <span className="summary-value delivery-fee">
                                {deliveryFee > 0 ? `+ ${formatPrice(DELIVERY_FEE)}` : '무료'}
                            </span>
                        </div>

                        {/* 💡 무료 배송 조건 미달 시 알림 메시지 추가 */}

                        {subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD && (
                            <p className="delivery-info">
                                🔔 **{formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)}** 추가 주문 시 무료 배송!
                            </p>
                        )}

                        <div className="summary-line total">
                            <span>총 결제 예상 금액</span>
                            {/* 💡 최종 결제 금액 반영 */}
                            <span className="summary-value final-total">{formatPrice(total)}</span>
                        </div>
                    </div>
                </section>

                <div className="order-actions">
                    <button className="btn-continue" onClick={() => navigate('/')}>쇼핑 계속하기</button>
                    {/* 💡 선택 상품 주문하기 버튼 이벤트 연결 및 subtotal 0일 경우 비활성화 */}

                    <button
                        className="btn-order"
                        onClick={handleOrderClick}
                        disabled={subtotal === 0} // 총 상품 금액이 0이면 버튼 비활성화
                    >
                        선택 상품 주문하기 ({formatPrice(total)})
                    </button>
                </div>

            </main>

            <footer>
                <p>&copy; 2025 ShopName. All rights reserved.</p>
            </footer>

        </>
    );
}
export default Cart;