interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  return <div className={`fade-in ${className}`} style={{ animationDelay: `${delay}s` }}>{children}</div>;
}
