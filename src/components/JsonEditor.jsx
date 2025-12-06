import { useState, useEffect, useRef } from 'react';
import { Textarea } from './ui/textarea';

export default function JsonEditor({ json, onUpdate, onError }) {
  const [value, setValue] = useState(JSON.stringify(json, null, 2));
  const lastJsonRef = useRef(JSON.stringify(json));
  const timeoutRef = useRef(null);

  useEffect(() => {
    const incoming = JSON.stringify(json);
    if (incoming !== lastJsonRef.current) {
      setValue(JSON.stringify(json, null, 2));
      lastJsonRef.current = incoming;
    }
  }, [json]);

  const handleChange = (e) => {
    const val = e.target.value;
    setValue(val);
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      try {
        const parsed = JSON.parse(val);
        if (!parsed.steps) throw new Error("Falta objeto 'steps'");
        onError(null);
        lastJsonRef.current = JSON.stringify(parsed);
        onUpdate(parsed);
      } catch (err) {
        onError(err.message);
      }
    }, 800);
  };

  return (
    <div className="w-full h-full p-3">
      <Textarea 
        value={value} 
        onChange={handleChange} 
        spellCheck={false}
        className="w-full h-full font-mono text-xs resize-none"
      />
    </div>
  );
}
