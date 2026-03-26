import { useEffect, useRef, useState } from 'react';
import { useContent } from '../../hooks/useContent';

interface StatItem {
  id: number;
  value: number;
  suffix: string;
  label: string;
}

function Counter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const duration = 2000;
        const steps = 60;
        const increment = target / steps;
        let current = 0;
        const interval = setInterval(() => {
          current += increment;
          if (current >= target) {
            setCount(target);
            clearInterval(interval);
          } else {
            setCount(Math.floor(current));
          }
        }, duration / steps);
      }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="text-4xl font-bold text-white">
      {count.toLocaleString('tr-TR')}{suffix}
    </div>
  );
}

export default function StatsSection() {
  const { data } = useContent('stats');
  const items: StatItem[] = data?.items || [];

  return (
    <section className="bg-[#0a2540] py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {items.map((item) => (
            <div key={item.id}>
              <Counter target={item.value} suffix={item.suffix} />
              <p className="text-gray-300 mt-2 text-sm font-medium">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
