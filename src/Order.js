import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 라우팅을 위해 useNavigate 사용
import './css/order.css';

// 가격 포맷팅 유틸리티 (Detail 컴포넌트에서 사용한 것을 재사용)
const formatPrice = (price) => {
    if (typeof price !== 'number' || isNaN(price)) return '0원';
    return price.toLocaleString('ko-KR') + '원';
};

// 가상 주문 데이터 (실제는 장바구니/API에서 가져옴)
const INITIAL_ORDER_DATA = {
    items: [
        { name: '프리미엄 클래식 코튼 티셔츠 (화이트/M)', quantity: 2, price: 78000 },
        { name: '데님 청바지 (블루/L)', quantity: 1, price: 48000 },
    ],
    subtotal: 126000,
    deliveryFee: 3000,
    total: 129000,
};

function Order() {
    const navigate = useNavigate();

    // 1. 상태 관리
    const [orderData] = useState(INITIAL_ORDER_DATA);
    const [recipientName, setRecipientName] = useState('');
    const [postcode, setPostcode] = useState('');
    const [address1, setAddress1] = useState('');
    const [address2, setAddress2] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [deliveryMemo, setDeliveryMemo] = useState('');
    const [selectedPayment, setSelectedPayment] = useState('card'); // 기본값: 신용카드
    const [isAgreed, setIsAgreed] = useState(false); // 약관 동의

    const { items, subtotal, deliveryFee, total } = orderData;
    
    // 2. 이벤트 핸들러 및 함수

    // 결제 수단 변경 핸들러
    const handlePaymentChange = (e) => {
        setSelectedPayment(e.target.value);
    };

    // 주문 제출 핸들러
    const handleSubmit = (e) => {
        e.preventDefault(); // 페이지 새로고침 방지 (React에서는 필수)

        if (!isAgreed) {
            alert('주문 내용 확인 및 결제 동의가 필요합니다.');
            return;
        }

        // 실제 주문 로직 (API 호출)을 여기에 구현
        const orderDetails = {
            recipientName,
            address: `${postcode}, ${address1}, ${address2}`,
            phoneNumber,
            deliveryMemo,
            paymentMethod: selectedPayment,
            totalAmount: total
        };

        console.log('주문 데이터 전송:', orderDetails);
        alert(`주문이 완료되었습니다. 총 ${formatPrice(total)} 결제.`);
        
        // 주문 완료 후 메인 페이지 또는 주문 완료 페이지로 이동
        // navigate('/order-complete');
    };

    return (
        <>
            <header className="simple-header">
                {/* 메인 페이지 이동도 React Router를 사용하도록 수정 */}
                <h1><a href="#" onClick={() => navigate('/')}>ShopName</a></h1>
            </header>

            <main className="order-main">
                <h2>🛍️ 주문/결제</h2>

                <form className="order-form" onSubmit={handleSubmit}>
                    
                    {/* 배송지 정보 */}
                    <section className="order-section delivery-info">
                        <h3>배송지 정보</h3>
                        <div className="input-group">
                            <label htmlFor="name">수령인</label>
                            <input 
                                type="text" 
                                id="name" 
                                name="recipient_name" 
                                value={recipientName}
                                onChange={(e) => setRecipientName(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="input-group address-group">
                            <label htmlFor="postcode">주소</label>
                            <input 
                                type="text" 
                                id="postcode" 
                                name="postcode" 
                                placeholder="우편번호" 
                                value={postcode}
                                onChange={(e) => setPostcode(e.target.value)}
                                required 
                            />
                            {/* 주소 검색 버튼은 onClick 이벤트를 처리해야 합니다. (여기서는 alert만) */}
                            <button type="button" className="btn-search-addr" onClick={() => alert('주소 검색 API 호출 기능이 필요합니다.')}>
                                주소 검색
                            </button>
                            <input 
                                type="text" 
                                id="addr1" 
                                name="address1" 
                                placeholder="기본 주소" 
                                value={address1}
                                onChange={(e) => setAddress1(e.target.value)}
                                required 
                            />
                            <input 
                                type="text" 
                                id="addr2" 
                                name="address2" 
                                placeholder="상세 주소 (동/호수)"
                                value={address2}
                                onChange={(e) => setAddress2(e.target.value)}
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="phone">연락처</label>
                            <input 
                                type="tel" 
                                id="phone" 
                                name="phone_number" 
                                placeholder="예: 010-1234-5678" 
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="input-group">
                            <label htmlFor="memo">배송 요청 사항</label>
                            <input 
                                type="text" 
                                id="memo" 
                                name="delivery_memo" 
                                placeholder="문 앞에 놓아주세요 등"
                                value={deliveryMemo}
                                onChange={(e) => setDeliveryMemo(e.target.value)}
                            />
                        </div>
                    </section>

                    {/* 주문 상품 정보 */}
                    <section className="order-section product-summary">
                        <h3>주문 상품 정보</h3>
                        <table className="summary-table">
                            <thead>
                                <tr>
                                    <th>상품명</th>
                                    <th>수량</th>
                                    <th>금액</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* 💡 동적 상품 목록 렌더링 */}
                                {items.map((item, index) => (
                                    <tr key={index}>
                                        <td>{item.name}</td>
                                        <td>{item.quantity}개</td>
                                        <td>{formatPrice(item.price)}</td>
                                    </tr>
                                ))}
                                <tr className="summary-total">
                                    <td colSpan="2">총 상품 금액</td>
                                    <td>{formatPrice(subtotal)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </section>
                    
                    {/* 결제 수단 */}
                    <section className="order-section payment-method">
                        <h3>결제 수단</h3>
                        <div className="payment-options" onChange={handlePaymentChange}>
                            <label><input type="radio" name="payment" value="card" checked={selectedPayment === 'card'} /> 신용카드 / 체크카드</label>
                            <label><input type="radio" name="payment" value="bank" checked={selectedPayment === 'bank'} /> 무통장 입금</label>
                            <label><input type="radio" name="payment" value="kakao" checked={selectedPayment === 'kakao'} /> 카카오페이</label>
                            <label><input type="radio" name="payment" value="naver" checked={selectedPayment === 'naver'} /> 네이버페이</label>
                        </div>
                        {/* 💡 selectedPayment 상태에 따라 무통장 입금 정보 표시/숨김 */}
                        <div className={`bank-info ${selectedPayment !== 'bank' ? 'hidden' : ''}`}>
                            <p>입금 계좌: **국민은행 123456-04-789012 (주)샵네임**</p>
                            <p className="warning-text">주문 후 3일 이내 미입금 시 자동 취소됩니다.</p>
                        </div>
                    </section>
                    
                    {/* 최종 결제 금액 */}
                    <section className="order-section final-payment">
                        <h3>최종 결제 금액</h3>
                        <div className="payment-box">
                            <div className="payment-row">
                                <span>상품 합계</span>
                                <span className="value">{formatPrice(subtotal)}</span>
                            </div>
                            <div className="payment-row">
                                <span>배송비</span>
                                <span className="value delivery-fee">{deliveryFee > 0 ? `+ ${formatPrice(deliveryFee)}` : '무료'}</span>
                            </div>
                            <div className="payment-row total-row">
                                <span>총 결제 금액</span>
                                <span className="final-value">{formatPrice(total)}</span>
                            </div>
                        </div>
                        
                        <div className="agreement">
                            <label>
                                <input 
                                    type="checkbox" 
                                    id="agreement" 
                                    checked={isAgreed}
                                    onChange={(e) => setIsAgreed(e.target.checked)}
                                    required // HTML5 유효성 검사 유지
                                /> 
                                주문 내용을 확인하였으며, 결제에 동의합니다.
                            </label>
                        </div>
                        
                        {/* 결제 금액을 버튼 텍스트에 동적으로 표시 */}
                        <button type="submit" className="btn-complete-order">
                            {formatPrice(total)} 결제하기
                        </button>
                    </section>
                </form>
            </main>

            <footer>
                <p>&copy; 2025 ShopName. All rights reserved.</p>
            </footer>
        </>
    );
}

export default Order;