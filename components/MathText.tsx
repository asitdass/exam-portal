'use client';

import 'katex/dist/katex.min.css';
import katex from 'katex';
import { useEffect, useRef } from 'react';

interface MathProps {
  text: string;
  className?: string;
}

export default function MathText({ text, className }: MathProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      // Logic: Split text by $$...$$ (Block) or $...$ (Inline)
      const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g);
      
      const html = parts.map(part => {
        const isBlock = part.startsWith('$$');
        const isInline = part.startsWith('$') && !isBlock;
        
        if (isBlock || isInline) {
          try {
            const content = isBlock ? part.slice(2, -2) : part.slice(1, -1);
            return katex.renderToString(content, { 
              displayMode: isBlock,
              throwOnError: false 
            });
          } catch (e) {
            return part; 
          }
        }
        return part; 
      }).join('');

      ref.current.innerHTML = html;
    }
  }, [text]);

  return <div ref={ref} className={className} />;
}