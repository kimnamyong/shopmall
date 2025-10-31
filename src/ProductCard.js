import React, { useState } from 'react';
import { Link } from 'react-router-dom'; 

// --- 서브 컴포넌트: 상품 카드 ---
const ProductCard = ({ product }) => {
  return (
    // 전체 카드를 클릭하면 상세 페이지로 이동하도록 <Link>로 감쌉니다.
    // to="/detail/1", to="/detail/2" 와 같은 경로가 생성됩니다.
    <Link to={`/detail/${product.id}`} className="product-card-link-wrapper">
      <div className="product-card">
        <div className="product-image-placeholder">{product.name}</div>
        <h3>{product.title}</h3>
        <p className="price">{product.price.toLocaleString()}원</p>        
        <button className="add-to-cart">담기</button> 
      </div>
    </Link>
  );
};

export default ProductCard;