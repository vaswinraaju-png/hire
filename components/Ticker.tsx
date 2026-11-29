'use client';
import { useEffect, useState } from 'react';

const ITEMS = ['a movie ticket', 'a plate of biryani', 'a couple of beers', 'a cab ride across the city', 'two fancy coffees', 'a pizza with extra cheese'];
export default function Ticker() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % ITEMS.length), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="ticker">
      {'₹'}499 is about the price of <b key={i}>{ITEMS[i]}</b>
    </div>
  );
}
