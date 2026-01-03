import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getStyles = (s: string) => {
    switch (s.toLowerCase()) {
      case 'available':
      case 'confirmed':
      case 'served':
      case 'paid':
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/20";
      case 'occupied':
      case 'checked_in':
      case 'preparing':
        return "bg-blue-500/15 text-blue-400 border-blue-500/20";
      case 'maintenance':
      case 'cleaning':
      case 'cancelled':
        return "bg-rose-500/15 text-rose-400 border-rose-500/20";
      case 'pending':
      case 'scheduled':
        return "bg-amber-500/15 text-amber-400 border-amber-500/20";
      default:
        return "bg-gray-500/15 text-gray-400 border-gray-500/20";
    }
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider",
      getStyles(status)
    )}>
      {status.replace('_', ' ')}
    </span>
  );
}
