interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'primary';
}

export function Card({ className, ...props }: CardProps) {
  return <div className={className} {...props} />;
}