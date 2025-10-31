import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/admin.css';

// 💡 API 통신을 위한 가상 함수 (실제 환경에서는 axios나 fetch를 사용해야 합니다)
const API_BASE_URL = 'http://localhost:4000/api';

// ====================================================
// 상품 API 함수 (기존 코드 유지)
// ... (fetchProductsFromServer, addProductToServer, updateProductInServer, deleteProductFromServer 유지)
// ====================================================

// 서버에서 상품 목록을 불러오는 함수 (GET /api/products)
async function fetchProductsFromServer() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) {
            throw new Error('상품 목록을 불러오는 데 실패했습니다.');
        }
        return await response.json();
    } catch (error) {
        console.error("API 통신 오류:", error);
        // 가상 데이터 반환 (실제 환경에서는 빈 배열)
        return [
            { id: 101, name: '프리미엄 클래식 티셔츠', price: 49000, title: '프리미엄 클래식 티셔츠' },
            { id: 102, name: '데님 롱스커트', price: 79000, title: '데님 롱스커트' },
            { id: 103, name: '베이직 울 니트', price: 55000, title: '베이직 울 니트' },
        ];
    }
}

// 서버에 새 상품 추가 요청을 보내는 함수 (POST /api/products)
async function addProductToServer(newProduct) {
    // 실제 서버 환경에서는 fetch를 사용해야 합니다.
    try {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newProduct),
        });
        if (response.status === 400) {
             const errorData = await response.json();
             throw new Error(errorData.message || '필수 데이터가 누락되었습니다.');
        }
        if (!response.ok) {
            throw new Error('상품 등록 요청에 실패했습니다.');
        }
        return await response.json();
    } catch (error) {
        console.error("API 등록 오류:", error);
        alert(`상품 등록 실패: ${error.message}`);
        return null;
    }
}

// 서버에 상품 수정 요청을 보내는 함수 (PUT /api/products/:id)
async function updateProductInServer(id, updatedProduct) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedProduct),
        });
        if (!response.ok) {
            throw new Error('상품 수정 요청에 실패했습니다.');
        }
        return await response.json();
    } catch (error) {
        console.error("API 수정 오류:", error);
        alert(`상품 ID: ${id} 수정 실패 (서버 오류)`);
        throw new Error('상품 수정 실패');
    }
}

// 서버에 상품 삭제 요청을 보내는 함수 (DELETE /api/products/:id)
async function deleteProductFromServer(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE',
        });
        if (response.status === 404) {
             throw new Error('삭제할 상품을 찾을 수 없습니다.');
        }
        if (!response.ok && response.status !== 204) {
             throw new Error('상품 삭제 요청에 실패했습니다.');
        }
        return true; 
    } catch (error) {
        console.error("API 삭제 오류:", error);
        alert(`상품 ID: ${id} 삭제 실패: ${error.message}`);
        return false;
    }
}


// ====================================================
// 회원 API 함수 (기존 코드 유지)
// ... (fetchUsersFromServer, deleteUserFromServer 유지)
// ====================================================

// 서버에서 회원 목록을 불러오는 함수 (GET /api/users)
async function fetchUsersFromServer() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        if (!response.ok) {
            throw new Error('회원 목록을 불러오는 데 실패했습니다.');
        }
        return await response.json();
    } catch (error) {
        console.error("회원 API 통신 오류:", error);
        // 오류 발생 시 가상 데이터 (ID는 서버에서 자동으로 생성되므로 임시 데이터의 ID는 임의로 설정)
        return [
            { id: 1, name: '테스터', email: 'test@example.com', createdAt: '2024-01-15T00:00:00.000Z' },
            { id: 2, name: '김철수', email: 'chulsoo@web.com', createdAt: '2024-03-22T00:00:00.000Z' },
            { id: 3, name: '이영희', email: 'younghee@web.com', createdAt: '2024-05-01T00:00:00.000Z' },
        ];
    }
}

// 서버에 회원 삭제 요청을 보내는 함수 (DELETE /api/users/:id)
async function deleteUserFromServer(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'DELETE',
        });
        if (response.status === 404) {
             throw new Error('삭제할 회원을 찾을 수 없습니다.');
        }
        if (!response.ok && response.status !== 204) {
             throw new Error('회원 삭제 요청에 실패했습니다.');
        }
        return true;
    } catch (error) {
        console.error("회원 삭제 API 오류:", error);
        alert(`회원 ID: ${id} 삭제 실패: ${error.message}`);
        return false;
    }
}


// ====================================================
// ✅ 주문 API 함수 (새로 추가)
// ====================================================

// 서버에서 전체 주문 목록을 불러오는 함수 (GET /api/orders)
// 실제 환경에서는 페이지네이션, 필터링 등 복잡한 로직이 필요합니다.
async function fetchAllOrdersFromServer() {
    try {
        // 실제 통신 대신 가상 지연 및 데이터 반환
        await new Promise(resolve => setTimeout(resolve, 300)); // 로딩 효과를 위한 지연
        
        // 가상 데이터 (INITIAL_RECENT_ORDERS를 확장)
        const allOrders = [
            ...INITIAL_RECENT_ORDERS,
            { id: 1006, items: '스웨이드 부츠', customer: '홍길동', amount: 180000, status: '배송 중', statusClass: 'shipping' },
            { id: 1007, items: '프리미엄 코트', customer: '강감찬', amount: 350000, status: '배송 완료', statusClass: 'completed' },
            { id: 1008, items: '기모 레깅스 외 3건', customer: '유관순', amount: 110000, status: '처리 중', statusClass: 'processing' },
        ];

        return allOrders.sort((a, b) => b.id - a.id); // 최신 주문이 위로
    } catch (error) {
        console.error("주문 API 통신 오류:", error);
        return [];
    }
}

// 서버에 주문 상태 수정 요청을 보내는 함수 (PUT /api/orders/:id)
async function updateOrderStatusInServer(id, newStatus) {
    console.log(`서버에 주문 ID: ${id}의 상태를 "${newStatus}"로 업데이트 요청...`);
    
    // 실제 서버 환경에서는 fetch를 사용해야 합니다.
    try {
        // 가상 지연
        await new Promise(resolve => setTimeout(resolve, 500)); 
        
        // 가상 응답
        if (Math.random() > 0.1) { // 90% 성공 가정
            const statusClassMap = {
                '처리 중': 'processing',
                '준비 중': 'processing',
                '배송 중': 'shipping',
                '배송 완료': 'completed',
                '취소': 'cancelled',
            };
            return {
                id: id,
                status: newStatus,
                statusClass: statusClassMap[newStatus] || 'processing'
            };
        } else {
            throw new Error('주문 상태 업데이트에 실패했습니다.');
        }
    } catch (error) {
        console.error("주문 상태 업데이트 오류:", error);
        alert(`주문 ID: ${id} 상태 업데이트 실패: ${error.message}`);
        throw error;
    }
}


// ----------------------------------------------------
// 💡 가상 데이터 및 유틸리티 정의 (기존 코드 유지)
// ----------------------------------------------------

const INITIAL_STATS = {
    orders: 125, sales: 5400000, newUsers: 32, lowStock: 7
};

const INITIAL_RECENT_ORDERS = [
    { id: 1001, items: '클래식 티셔츠 외 2건', customer: '김*민', amount: 89000, status: '처리 중', statusClass: 'processing' },
    { id: 1002, items: '데님 스커트', customer: '이*현', amount: 79000, status: '배송 완료', statusClass: 'completed' },
    { id: 1003, items: '울 니트', customer: '박*수', amount: 55000, status: '취소', statusClass: 'cancelled' },
    { id: 1004, items: '프리미엄 셔츠 외 1건', customer: '최*영', amount: 120000, status: '준비 중', statusClass: 'processing' },
    { id: 1005, items: '스포츠 레깅스', customer: '정*미', amount: 42000, status: '처리 중', statusClass: 'processing' },
];

const ORDER_STATUSES = ['처리 중', '준비 중', '배송 중', '배송 완료', '취소']; // 주문 상태 목록

const formatPrice = (price) => {
    if (typeof price !== 'number' || isNaN(price)) return '0원';
    return price.toLocaleString('ko-KR') + ' 원';
};

const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleDateString('ko-KR');
};

// --- 서브 컴포넌트: 네비게이션 항목 ---
const NavItem = ({ to, icon, label, isActive, onClick }) => (
    <li className={isActive ? 'active' : ''}>
        <a href="#" onClick={(e) => { e.preventDefault(); onClick(to); }}>
            {icon} {label}
        </a>
    </li>
);

// ====================================================
// 상품 등록 폼 (ProductRegistrationForm) (기존 코드 유지)
// ...
// ====================================================
const ProductRegistrationForm = ({ onAddProduct, onClose }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const parsedPrice = parseInt(price, 10);

        if (!name || isNaN(parsedPrice) || parsedPrice <= 0) {
            alert('유효한 상품명과 가격(숫자)을 입력해주세요.');
            return;
        }

        setLoading(true);
        try {
            await onAddProduct({
                name,
                title: name,
                price: parsedPrice
            });
            onClose(); 
        } catch (error) {
            // 에러는 onAddProduct 내부에서 처리됨 (Alert)
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>➕ 새 상품 등록</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">상품명:</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="price">가격 (원):</label>
                        <input
                            id="price"
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="add-btn" disabled={loading}>
                            {loading ? '등록 중...' : '상품 등록'}
                        </button>
                        <button type="button" className="cancel-btn" onClick={onClose} disabled={loading}>
                            취소
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ====================================================
// 상품 수정 폼 (ProductEditForm) (기존 코드 유지)
// ...
// ====================================================
const ProductEditForm = ({ product, onUpdateProduct, onClose }) => {
    const [name, setName] = useState(product.name || '');
    const [price, setPrice] = useState(String(product.price) || '');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const parsedPrice = parseInt(price, 10);

        if (!name || isNaN(parsedPrice) || parsedPrice <= 0) {
            alert('유효한 상품명과 가격(숫자)을 입력해주세요.');
            return;
        }

        const updatedData = {
            name,
            title: name, 
            price: parsedPrice
        };

        setLoading(true);
        try {
            await onUpdateProduct(product.id, updatedData);
            onClose(); 
        } catch (error) {
            // 에러는 onUpdateProduct 내부에서 이미 처리 (Alert)
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>✏️ 상품 수정 (ID: {product.id})</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="edit-name">상품명:</label>
                        <input
                            id="edit-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="edit-price">가격 (원):</label>
                        <input
                            id="edit-price"
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="edit-btn" disabled={loading}>
                            {loading ? '수정 중...' : '정보 수정'}
                        </button>
                        <button type="button" className="cancel-btn" onClick={onClose} disabled={loading}>
                            취소
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// ====================================================
// 상품 관리 페이지 (ProductManagement) (기존 코드 유지)
// ...
// ====================================================
const ProductManagement = ({ handleLogout }) => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
    const [productToEdit, setProductToEdit] = useState(null); 

    // 상품 목록 불러오기 (서버 GET)
    const loadProducts = useCallback(async () => {
        setIsLoading(true);
        const data = await fetchProductsFromServer();

        // [추가] 로딩된 상품 목록을 ID 기준으로 내림차순 정렬 (최신 상품이 맨 위로)
        const sortedData = data.sort((a, b) => b.id - a.id);

        setProducts(sortedData);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    // 새 상품 등록 처리 함수 (서버 POST)
    const handleAddProduct = async (newProductData) => {
        const addedProduct = await addProductToServer(newProductData);

        if (addedProduct) {
            setProducts(prevProducts => [addedProduct, ...prevProducts]);
            alert(`🎉 상품 [${addedProduct.name}]이 성공적으로 등록되었습니다!`);
            return addedProduct;
        }
        throw new Error('상품 등록 실패');
    };

    // 상품 수정 처리 함수 (서버 PUT)
    const handleUpdateProduct = async (id, updatedData) => {
        const updatedProduct = await updateProductInServer(id, updatedData);

        if (updatedProduct) {
            setProducts(prevProducts => 
                prevProducts.map(product => 
                    product.id === id ? updatedProduct : product
                )
            );
            alert(`✅ 상품 [${updatedProduct.name}]이 성공적으로 수정되었습니다!`);
            return updatedProduct;
        }
        throw new Error('상품 수정 실패');
    };

    // 상품 수정 모달 열기 핸들러
    const handleEdit = (product) => {
        setProductToEdit(product);
    };

    // 상품 삭제 핸들러 (서버 DELETE)
    const handleDelete = async (id, name) => {
        if (window.confirm(`[${name}] 상품을 정말로 삭제하시겠습니까? (ID: ${id})`)) {
            const success = await deleteProductFromServer(id);
            if (success) {
                alert(`[${name}] 상품이 성공적으로 삭제되었습니다.`);
                setProducts(prevProducts => prevProducts.filter(product => product.id !== id));
            }
        }
    };

    // 검색 필터링 (클라이언트 필터링)
    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <header className="admin-header">
                <h2>🛍️ 상품 관리</h2>
                <button className="logout-btn" onClick={handleLogout}>로그아웃</button>
            </header>

            <section className="product-management">
                <div className="controls">
                    {/* 💡 등록 모달 열기 버튼 */}
                    <button className="add-btn" onClick={() => setIsRegistrationModalOpen(true)}>
                        ➕ 새 상품 등록
                    </button>
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="상품명 검색..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            required
                        />
                        <button>🔍</button>
                    </div>
                </div>

                {isLoading ? (
                    <p>데이터를 서버에서 불러오는 중입니다...</p>
                ) : (
                    <table className="data-table product-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>상품명</th>
                                <th>가격</th>
                                <th>액션</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.length > 0 ? (
                                filteredProducts.map(product => (
                                    <tr key={product.id}>
                                        <td>#{product.id}</td>
                                        <td>{product.name}</td>
                                        <td>{formatPrice(product.price)}</td>
                                        <td>
                                            <button 
                                                className="action-btn edit" 
                                                onClick={() => handleEdit(product)}
                                            >
                                                수정
                                            </button>
                                            <button
                                                className="action-btn delete"
                                                onClick={() => handleDelete(product.id, product.name)}
                                            >
                                                삭제
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="no-data">
                                        {searchTerm ? `"${searchTerm}"에 해당하는 상품이 없습니다.` : '등록된 상품이 없습니다.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </section>

            {/* 💡 상품 등록 모달 렌더링 */}
            {isRegistrationModalOpen && (
                <ProductRegistrationForm
                    onAddProduct={handleAddProduct}
                    onClose={() => setIsRegistrationModalOpen(false)}
                />
            )}

            {/* ✅ 상품 수정 모달 렌더링 */}
            {productToEdit && (
                <ProductEditForm
                    product={productToEdit}
                    onUpdateProduct={handleUpdateProduct}
                    onClose={() => setProductToEdit(null)}
                />
            )}
        </>
    );
};


// ----------------------------------------------------
// 회원 관리 페이지 (UserManagement) (기존 코드 유지)
// ...
// ----------------------------------------------------
const UserManagement = ({ handleLogout }) => {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // 회원 목록 불러오기 (서버 GET)
    const loadUsers = useCallback(async () => {
        setIsLoading(true);
        const data = await fetchUsersFromServer();
        // ID 기준으로 내림차순 정렬 (최신 회원이 맨 위로)
        const sortedData = data.sort((a, b) => b.id - a.id); 
        setUsers(sortedData);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    // 회원 삭제 핸들러 (서버 DELETE)
    const handleDeleteUser = async (id, name) => {
        if (window.confirm(`[${name}] 회원을 강제로 탈퇴 처리하시겠습니까? (ID: ${id})`)) {
            const success = await deleteUserFromServer(id);
            if (success) {
                alert(`[${name}] 회원이 성공적으로 삭제(탈퇴)되었습니다.`);
                // 성공 시 목록에서 제거하여 UI 업데이트
                setUsers(prevUsers => prevUsers.filter(user => user.id !== id));
            }
        }
    };

    // 검색 필터링 (클라이언트 필터링: 이름 또는 이메일)
    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <header className="admin-header">
                <h2>👤 회원 관리</h2>
                <button className="logout-btn" onClick={handleLogout}>로그아웃</button>
            </header>

            <section className="user-management">
                <div className="controls">
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="이름 또는 이메일 검색..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            required
                        />
                        <button>🔍</button>
                    </div>
                </div>

                {isLoading ? (
                    <p>회원 정보를 서버에서 불러오는 중입니다...</p>
                ) : (
                    <table className="data-table user-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>이름</th>
                                <th>이메일</th>
                                <th>가입일</th>
                                <th>액션</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map(user => (
                                    <tr key={user.id}>
                                        <td>#{user.id}</td>
                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td>{formatDate(user.createdAt)}</td>
                                        <td>
                                            <button 
                                                className="action-btn delete"
                                                onClick={() => handleDeleteUser(user.id, user.name)}
                                            >
                                                강제 탈퇴
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="no-data">
                                        {searchTerm ? `"${searchTerm}"에 해당하는 회원이 없습니다.` : '등록된 회원이 없습니다.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </section>
        </>
    );
};


// ====================================================
// ✅ 새로운 컴포넌트: 주문 관리 페이지 (OrderManagement)
// ====================================================
const OrderManagement = ({ handleLogout }) => {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // 주문 목록 불러오기 (서버 GET)
    const loadOrders = useCallback(async () => {
        setIsLoading(true);
        const data = await fetchAllOrdersFromServer();
        setOrders(data); 
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);
    
    // 주문 상태 변경 핸들러 (서버 PUT)
    const handleStatusChange = async (orderId, newStatus, customerName) => {
        if (!window.confirm(`주문 ID: ${orderId}의 상태를 "${newStatus}"(으)로 변경하시겠습니까?`)) {
            return;
        }

        try {
            const updatedOrderData = await updateOrderStatusInServer(orderId, newStatus);
            
            // 성공적으로 업데이트된 데이터를 이용해 UI 상태 업데이트
            setOrders(prevOrders => prevOrders.map(order => 
                order.id === orderId ? { ...order, status: updatedOrderData.status, statusClass: updatedOrderData.statusClass } : order
            ));
            alert(`✅ 주문 ID: ${orderId} (${customerName}) 상태가 "${newStatus}"로 성공적으로 변경되었습니다.`);
        } catch (error) {
            // updateOrderStatusInServer 내부에서 alert 처리됨
            console.error(error);
        }
    };

    // 검색 필터링 (클라이언트 필터링: 주문 번호, 상품명, 주문자)
    const filteredOrders = orders.filter(order =>
        String(order.id).includes(searchTerm) ||
        order.items.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.toLowerCase().includes(searchTerm.toLowerCase())
    );


    return (
        <>
            <header className="admin-header">
                <h2>📋 주문 관리</h2>
                <button className="logout-btn" onClick={handleLogout}>로그아웃</button>
            </header>

            <section className="order-management">
                <div className="controls">
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="주문 번호, 상품명, 주문자 검색..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            required
                        />
                        <button>🔍</button>
                    </div>
                </div>

                {isLoading ? (
                    <p>주문 정보를 서버에서 불러오는 중입니다...</p>
                ) : (
                    <table className="data-table order-table">
                        <thead>
                            <tr>
                                <th>주문 번호</th>
                                <th>상품 정보</th>
                                <th>주문자</th>
                                <th>총 금액</th>
                                <th>상태</th>
                                <th>액션</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.length > 0 ? (
                                filteredOrders.map(order => (
                                    <tr key={order.id}>
                                        <td>#{order.id}</td>
                                        <td>{order.items}</td>
                                        <td>{order.customer}</td>
                                        <td>{formatPrice(order.amount)}</td>
                                        {/* 상태 표시 (클래스 적용) */}
                                        <td className={`status ${order.statusClass || 'processing'}`}>
                                            **{order.status}**
                                        </td>
                                        <td>
                                            {/* 상태 변경 드롭다운 */}
                                            <select
                                                className="action-select"
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order.id, e.target.value, order.customer)}
                                            >
                                                {ORDER_STATUSES.map(status => (
                                                    <option key={status} value={status}>{status}</option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="no-data">
                                        {searchTerm ? `"${searchTerm}"에 해당하는 주문이 없습니다.` : '등록된 주문이 없습니다.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </section>
        </>
    );
};


// ====================================================
// 메인 컴포넌트: Admin (회원 관리 메뉴 연결)
// ====================================================
function Admin() {
    const navigate = useNavigate();

    // 1. 상태 관리
    const [stats] = useState(INITIAL_STATS);
    const [activeMenu, setActiveMenu] = useState('orders'); // 테스트를 위해 'orders'를 기본값으로 변경

    // 2. 이벤트 핸들러
    const handleNavClick = (route) => {
        setActiveMenu(route);
        console.log(`메뉴 이동: /admin/${route}`);

        if (route === 'home') {
            navigate('/');
        }
    };

    const handleLogout = () => {
        if (window.confirm('로그아웃 하시겠습니까?')) {
            navigate('/login');
        }
    };

    // 3. 현재 내용 컴포넌트 렌더링
    const renderContent = () => {
        switch (activeMenu) {
            case 'dashboard':
                return (
                    <>
                        <header className="admin-header">
                            <h2>📊 대시보드</h2>
                            <button className="logout-btn" onClick={handleLogout}>로그아웃</button>
                        </header>
                        <section className="dashboard-stats">
                            <div className="stat-card orders"><h4>오늘의 주문</h4><p>{stats.orders} 건</p></div>
                            <div className="stat-card sales"><h4>오늘의 매출</h4><p>{formatPrice(stats.sales)}</p></div>
                            <div className="stat-card users"><h4>신규 회원</h4><p>{stats.newUsers} 명</p></div>
                            <div className="stat-card stock"><h4>재고 부족</h4><p className="warning">{stats.lowStock} 품목</p></div>
                        </section>
                        <section className="recent-data">
                            <h3>최근 5개 주문</h3>
                            <table className="data-table">
                                <thead>
                                    <tr><th>주문 번호</th><th>상품명</th><th>주문자</th><th>금액</th><th>상태</th></tr>
                                </thead>
                                <tbody>
                                    {INITIAL_RECENT_ORDERS.map(order => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td><td>{order.items}</td><td>{order.customer}</td>
                                            <td>{order.amount.toLocaleString('ko-KR')}</td>
                                            <td className={`status ${order.statusClass}`}>{order.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>
                    </>
                );
            case 'products':
                // 상품 관리 페이지 렌더링
                return <ProductManagement handleLogout={handleLogout} />;
            case 'users':
                // 회원 관리 페이지 렌더링
                return <UserManagement handleLogout={handleLogout} />; 
            case 'orders':
                // ✅ 주문 관리 페이지 렌더링
                return <OrderManagement handleLogout={handleLogout} />; 
            case 'settings':
                return (
                    <header className="admin-header">
                        <h2>⚙️ 설정</h2>
                        <button className="logout-btn" onClick={handleLogout}>로그아웃</button>
                        <section><p>선택하신 **설정** 페이지의 내용이 여기에 표시됩니다.</p></section>
                    </header>
                );
            default:
                return null;
        }
    };

    // 4. 컴포넌트 렌더링
    return (
        <div className="admin-wrapper">

            {/* 사이드바 */}
            <aside className="sidebar">
                <div className="logo-admin"><h3>ShopName Admin</h3></div>
                <nav className="main-nav">
                    <ul>
                        <NavItem to="dashboard" icon="📊" label="대시보드" isActive={activeMenu === 'dashboard'} onClick={handleNavClick} />
                        <NavItem to="products" icon="🛍️" label="상품 관리" isActive={activeMenu === 'products'} onClick={handleNavClick} />
                        <NavItem to="orders" icon="📋" label="주문 관리" isActive={activeMenu === 'orders'} onClick={handleNavClick} />
                        <NavItem to="users" icon="👤" label="회원 관리" isActive={activeMenu === 'users'} onClick={handleNavClick} />
                        <NavItem to="settings" icon="⚙️" label="설정" isActive={activeMenu === 'settings'} onClick={handleNavClick} />

                        <li>
                            <a href="#" onClick={() => navigate('/')}>🏠 쇼핑몰 홈</a>
                        </li>
                    </ul>
                </nav>
            </aside>

            {/* 메인 콘텐츠 */}
            <main className="admin-content">
                {renderContent()}
            </main>
        </div>
    );
}

export default Admin;