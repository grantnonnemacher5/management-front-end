import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';

function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

function ConfettiOnClick() {
  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const christmas = new Date(year, 11, 25); // December 25
    const newYears = new Date(year + 1, 0, 1); // January 1 of the next year
    const fourthOfJuly = new Date(year, 6, 4); // July 4

    // Check if current date is between Christmas and New Year's or on Fourth of July
    const isHolidaySeason = today >= christmas && today < newYears;
    const isFourthOfJuly = today.getDate() === fourthOfJuly.getDate() && today.getMonth() === fourthOfJuly.getMonth();

    if (isHolidaySeason || isFourthOfJuly) {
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
    }
  }, []);

  return null;
}

export default ConfettiOnClick;