import * as TabsPrimitive from '@radix-ui/react-tabs'
import { cn } from 'src/lib/cn'

export const Tabs = TabsPrimitive.Root

export function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn('inline-flex h-10 items-center gap-1 rounded-lg bg-hover p-1', className)}
      {...props}
    />
  )
}

export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'rounded-md px-3 py-1.5 text-sm text-muted data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-card',
        className
      )}
      {...props}
    />
  )
}

export const TabsContent = TabsPrimitive.Content
