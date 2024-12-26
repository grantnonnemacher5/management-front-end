import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';

function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

function ConfettiOnClick() {
  useEffect(() => {
    function handleClick(event) {
      confetti({
        colors: ['#165B33', '#146B3A', '#F8B229', '#EA4630', '#BB2528'],
        angle: randomInRange(55, 125),
        spread: randomInRange(20, 50),
        particleCount: randomInRange(5, 10),
        startVelocity: 25,
        origin: {
          x: event.clientX / window.innerWidth,
          y: event.clientY / window.innerHeight,
        },
      });
    }

    // Add the event listener
    window.addEventListener('click', handleClick);

    // Cleanup
    return () => {
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return null;
}

export default ConfettiOnClick;