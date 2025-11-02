import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import React from 'react';

const fall = keyframes`
  0% {
    transform: translateY(0vh) rotate(0deg);
    opacity: 1;
  }
  10% {
    opacity: 1;
  }
  100% {
    transform: translateY(110vh) rotate(360deg);
    opacity: 0;
  }
`;

const Leaf = styled.img`
  position: fixed;
  top: -10vh;
  left: ${({ left }) => left}%;
  width: ${({ size }) => size}px;
  animation: ${fall} ${({ duration }) => duration}s linear infinite;
  animation-delay: ${({ delay }) => delay}s;
  transform: rotate(${() => Math.random() * 360}deg);
  z-index: 1; /* อยู่หลัง card (ถ้า card z-index 2+) */
  pointer-events: none; /* ไม่บังคลิก! สำคัญสุด */
`;

export default function LeafFall() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        zIndex: 1, // ให้อยู่หลัง card แต่ยังอยู่เหนือ background
        pointerEvents: 'none', // ปิดรับคลิกทั้ง container
      }}
    >
      {Array.from({ length: 30 }).map((_, i) => (
        <Leaf
          key={i}
          src={`/leaves/leaf${(i % 3) + 1}.png`}
          left={Math.random() * 100}
          size={20 + Math.random() * 40}
          duration={6 + Math.random() * 4}
          delay={Math.random() * 5}
        />
      ))}
    </div>
  );
}
