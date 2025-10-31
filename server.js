// 1. Express 및 미들웨어 모듈 가져오기
const express = require('express');
const cors = require('cors'); // CORS 허용

// 2. Express 애플리케이션 생성
const app = express();
const PORT = 4000; // 서버 포트 번호

// =================================================================
// 3. In-memory 데이터 정의 (서버 재시작 시 초기화됨)
// =================================================================

// 상품 데이터 (초기 목록)
let products = [
    { id: 1, name: '클래식 티셔츠', title: '클래식 티셔츠', price: 25000 },
    { id: 2, name: '데님 청바지', title: '데님 청바지', price: 48000 },
    { id: 3, name: '레더 백', title: '레더 백', price: 79000 },
    { id: 4, name: '스니커즈', title: '스니커즈', price: 65000 },
    { id: 5, name: '체크 셔츠', title: '체크 셔츠', price: 39000 },
    { id: 6, name: '후드 집업', title: '후드 집업', price: 52000 },
];
let nextProductId = products.length + 1; // 새 상품 ID 생성용 카운터

// 장바구니 데이터 구조: [{ productId: number, quantity: number }]
let cart = [];

// 회원 데이터 (초기 목록)
let users = [
    // 테스트용 초기 사용자 (선택 사항)
    { id: 1, name: '테스터', email: 'test@example.com', password: 'password123', createdAt: new Date('2024-01-15').toISOString() },
    { id: 2, name: '김철수', email: 'chulsoo@web.com', password: 'pw456', createdAt: new Date('2024-03-22').toISOString() },
    { id: 3, name: '이영희', email: 'younghee@web.com', password: 'pw789', createdAt: new Date('2024-05-01').toISOString() },
    { id: 4, name: '관리자', email: 'admin@web.com', password: 'admin', createdAt: new Date().toISOString() }, // 관리자 계정 추가
    { id: 5, name: '관리자2', email: 'aaa@aaa.aaa', password: 'aaa', createdAt: new Date().toISOString() },
];
let nextUserId = users.length + 1; // 새 사용자 ID 생성용 카운터

// =================================================================
// 4. 미들웨어 설정
// =================================================================

// CORS 허용 설정
app.use(cors());
// POST 및 PUT 요청 본문의 JSON 데이터를 파싱하기 위한 설정 (필수)
app.use(express.json());


// =================================================================
// 5. 상품(Products) 라우트 (RESTful CRUD)
// =================================================================

// GET: 모든 상품 목록 조회
app.get('/api/products', (req, res) => {
    console.log('GET /api/products 요청 수신: 모든 상품 조회');
    res.json(products);
});

// POST: 새 상품 추가
app.post('/api/products', (req, res) => {
    const newProduct = {
        id: nextProductId++,
        ...req.body, // name, title, price 등을 요청 본문에서 받음
    };

    if (!newProduct.name || typeof newProduct.price !== 'number') {
        return res.status(400).json({ message: '상품 이름과 가격(숫자)은 필수입니다.' });
    }

    products.push(newProduct);
    console.log('POST /api/products: 상품 추가됨', newProduct);
    res.status(201).json(newProduct); // 201 Created 응답
});

// GET: 특정 ID의 상품 조회
app.get('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const product = products.find(p => p.id === id);

    if (product) {
        console.log(`GET /api/products/${id}: 상품 조회 성공`);
        res.json(product);
    } else {
        console.log(`GET /api/products/${id}: 상품을 찾을 수 없음`);
        res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }
});

// PUT: 특정 ID의 상품 정보 수정
app.put('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const index = products.findIndex(p => p.id === id);

    if (index !== -1) {
        products[index] = { ...products[index], ...req.body, id: id };
        console.log(`PUT /api/products/${id}: 상품 수정 성공`);
        res.json(products[index]);
    } else {
        console.log(`PUT /api/products/${id}: 상품을 찾을 수 없음 (수정 실패)`);
        res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }
});

// DELETE: 특정 ID의 상품 삭제
app.delete('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const initialLength = products.length;

    // 상품 목록에서 제거
    products = products.filter(p => p.id !== id);

    if (products.length < initialLength) {
        console.log(`DELETE /api/products/${id}: 상품 삭제 성공`);
        // 장바구니에서도 해당 상품이 있다면 제거
        cart = cart.filter(item => item.productId !== id);
        res.status(204).send(); // 204 No Content
    } else {
        console.log(`DELETE /api/products/${id}: 상품을 찾을 수 없음 (삭제 실패)`);
        res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }
});


// =================================================================
// 6. 장바구니(Cart) 라우트
// =================================================================

// GET: 장바구니 목록 조회
app.get('/api/cart', (req, res) => {
    console.log('GET /api/cart 요청 수신: 장바구니 조회');
    // 장바구니 아이템(productId, quantity)에 상품 상세 정보(name, price 등)를 결합하여 반환
    const fullCart = cart.map(item => {
        const product = products.find(p => p.id === item.productId);
        // 상품이 삭제되었을 경우를 대비하여 기본값 설정
        return {
            productId: item.productId,
            quantity: item.quantity,
            name: product ? product.name : '알 수 없는 상품',
            price: product ? product.price : 0,
            title: product ? product.title : 'N/A'
        };
    });
    res.json(fullCart);
});

// POST: 장바구니에 상품 추가 (또는 기존 상품 수량 증가)
app.post('/api/cart', (req, res) => {
    const { productId, quantity = 1 } = req.body;
    const prodId = parseInt(productId, 10);
    const qty = parseInt(quantity, 10);

    const product = products.find(p => p.id === prodId);
    if (!product) {
        return res.status(404).json({ message: '장바구니에 추가할 상품을 찾을 수 없습니다.' });
    }

    const existingItemIndex = cart.findIndex(item => item.productId === prodId);

    if (existingItemIndex > -1) {
        // 이미 존재하는 경우, 수량 업데이트
        cart[existingItemIndex].quantity += qty;
        console.log(`POST /api/cart: 상품 ${prodId} 수량 ${qty} 증가, 현재: ${cart[existingItemIndex].quantity}`);
    } else {
        // 새로 추가하는 경우
        cart.push({
            productId: prodId,
            quantity: qty,
        });
        console.log(`POST /api/cart: 상품 ${prodId} 장바구니에 ${qty}개 추가`);
    }

    // 업데이트된 장바구니 상태 반환
    res.status(200).json(cart);
});

// PUT: 장바구니 특정 상품의 수량 업데이트 (전체 교체)
app.put('/api/cart/:productId', (req, res) => {
    const prodId = parseInt(req.params.productId, 10);
    const { quantity } = req.body;
    const newQuantity = parseInt(quantity, 10);

    if (typeof newQuantity !== 'number' || newQuantity < 1) {
        return res.status(400).json({ message: '유효한 수량(1 이상)을 제공해야 합니다.' });
    }

    const itemIndex = cart.findIndex(item => item.productId === prodId);

    if (itemIndex > -1) {
        cart[itemIndex].quantity = newQuantity;
        console.log(`PUT /api/cart/${prodId}: 수량 ${newQuantity}로 업데이트`);
        res.json(cart[itemIndex]);
    } else {
        console.log(`PUT /api/cart/${prodId}: 장바구니에서 상품을 찾을 수 없음`);
        res.status(404).json({ message: '장바구니에서 상품을 찾을 수 없습니다.' });
    }
});

// DELETE: 장바구니에서 특정 상품 제거
app.delete('/api/cart/:productId', (req, res) => {
    const prodId = parseInt(req.params.productId, 10);
    const initialLength = cart.length;

    cart = cart.filter(item => item.productId !== prodId);

    if (cart.length < initialLength) {
        console.log(`DELETE /api/cart/${prodId}: 장바구니에서 상품 제거 성공`);
        res.status(204).send(); // 204 No Content
    } else {
        console.log(`DELETE /api/cart/${prodId}: 장바구니에서 상품을 찾을 수 없음 (삭제 실패)`);
        res.status(404).json({ message: '장바구니에서 상품을 찾을 수 없습니다.' });
    }
});


// =================================================================
// ✅ 7. 회원 관리(Users) 라우트 (관리자용)
// =================================================================

// GET: 모든 회원 목록 조회 (관리자용)
app.get('/api/users', (req, res) => {
    console.log('GET /api/users 요청 수신: 모든 회원 목록 조회');

    // 보안을 위해 비밀번호 필드를 제외하고 반환합니다.
    const safeUsers = users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    });

    res.json(safeUsers);
});

// DELETE: 특정 ID의 회원 삭제 (강제 탈퇴 처리)
app.delete('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const initialLength = users.length;

    // 회원 목록에서 제거
    users = users.filter(user => user.id !== id);

    if (users.length < initialLength) {
        console.log(`DELETE /api/users/${id}: 회원 삭제(강제 탈퇴) 성공`);
        res.status(204).send(); // 204 No Content
    } else {
        console.log(`DELETE /api/users/${id}: 회원을 찾을 수 없음 (삭제 실패)`);
        res.status(404).json({ message: '해당 ID의 회원을 찾을 수 없습니다.' });
    }
});


// -----------------------------------------------------------------
// 💡 API 엔드포인트: 회원가입 (POST /api/join)
// -----------------------------------------------------------------
app.post('/api/join', (req, res) => {
    const { name, email, password } = req.body;

    console.log(`[서버] 회원가입 요청 수신: 이메일=${email}, 이름=${name}`);

    // 필수 필드 검증
    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: '필수 입력 항목(이름, 이메일, 비밀번호)을 모두 입력해야 합니다.'
        });
    }

    // 이메일 중복 검사
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        console.log(`[서버] 중복된 이메일 발견: ${email}`);
        return res.status(409).json({
            success: false,
            message: '이미 사용 중인 이메일 주소입니다.'
        });
    }

    // 새로운 사용자 저장 (실제로는 비밀번호 해싱 후 저장)
    const newUser = {
        id: nextUserId++,
        name,
        email,
        // 경고: 실제 환경에서는 절대로 비밀번호를 평문으로 저장하면 안 됩니다.
        password: password,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);

    console.log(`[서버] 회원가입 성공: ${email}, 현재 총 사용자 수: ${users.length}`);

    // 성공 응답 전송
    return res.status(201).json({
        success: true,
        message: '회원가입이 성공적으로 완료되었습니다.',
        user: { name: newUser.name, email: newUser.email }
    });
});


// -----------------------------------------------------------------
// 💡 API 엔드포인트: 로그인 (POST /api/login)
// -----------------------------------------------------------------
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const email = username;

    console.log(`[서버] 로그인 요청 수신: 이메일=${email}`);

    // 1. 사용자 찾기 (이메일 기준)
    const user = users.find(u => u.email === email);

    if (!user) {
        console.log(`[서버] 로그인 실패: 사용자(${email})를 찾을 수 없음`);
        return res.status(401).json({
            success: false,
            message: '아이디 또는 비밀번호를 잘못 입력했습니다.'
        });
    }

    // 2. 비밀번호 검증
    if (user.password !== password) {
        console.log(`[서버] 로그인 실패: 비밀번호 불일치 (${email})`);
        return res.status(401).json({
            success: false,
            message: '아이디 또는 비밀번호를 잘못 입력했습니다.'
        });
    }

    // 3. 로그인 성공
    console.log(`[서버] 로그인 성공: ${email}`);

    return res.status(200).json({
        success: true,
        message: '로그인에 성공했습니다.',
        token: 'mock-jwt-token-12345',
        user: { name: user.name, email: user.email }
    });
});


// =================================================================
// 8. 서버 시작
// =================================================================

app.listen(PORT, () => {
    console.log(`\n========================================================`);
    console.log(`✅ 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
    console.log(`========================================================`);
    console.log(` [상품 API 테스트]`);
    console.log(` - 모든 상품 조회 (GET): http://localhost:${PORT}/api/products`);
    console.log(`\n [장바구니 API 테스트]`);
    console.log(` - 장바구니 조회 (GET): http://localhost:${PORT}/api/cart`);
    console.log(`\n [회원 API 테스트]`);
    console.log(` - 회원가입 (POST): http://localhost:${PORT}/api/join`);
    console.log(` - 로그인 (POST): http://localhost:${PORT}/api/login`);
    console.log(`\n [관리자 - 회원 관리 API 테스트]`);
    console.log(` - 모든 회원 조회 (GET): http://localhost:${PORT}/api/users`);
    console.log(` - 특정 회원 삭제 (DELETE): http://localhost:${PORT}/api/users/1`);
    console.log(`========================================================\n`);
});