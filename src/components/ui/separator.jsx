export function Separator({ className = '', ...props }) {
  return <div role='separator' className={`h-px w-full bg-border ${className}`} {...props} />
}
