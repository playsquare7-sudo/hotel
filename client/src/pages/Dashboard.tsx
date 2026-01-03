import { useBookings } from "@/hooks/use-bookings";
import { useRooms } from "@/hooks/use-rooms";
import { useOrders } from "@/hooks/use-restaurant";
import { StatsCard } from "@/components/StatsCard";
import { BedDouble, CalendarCheck, DollarSign, ChefHat } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function Dashboard() {
  const { data: bookings } = useBookings();
  const { data: rooms } = useRooms();
  const { data: orders } = useOrders();

  // Basic stats calculation (in a real app, backend would aggregate these)
  const totalRevenue = (bookings?.reduce((acc, b) => acc + b.totalPrice, 0) || 0) + 
                       (orders?.reduce((acc, o) => acc + o.totalAmount, 0) || 0);
  
  const formattedRevenue = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalRevenue / 100);
  
  const occupiedRooms = rooms?.filter(r => r.status === 'occupied').length || 0;
  const totalRooms = rooms?.length || 1;
  const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100);

  const activeBookings = bookings?.filter(b => b.status === 'confirmed' || b.status === 'checked_in').length || 0;
  const pendingOrders = orders?.filter(o => o.status === 'pending' || o.status === 'preparing').length || 0;

  const chartData = [
    { name: 'Mon', revenue: 4000 },
    { name: 'Tue', revenue: 3000 },
    { name: 'Wed', revenue: 2000 },
    { name: 'Thu', revenue: 2780 },
    { name: 'Fri', revenue: 5890 },
    { name: 'Sat', revenue: 8390 },
    { name: 'Sun', revenue: 6490 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-4xl font-serif font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of hotel performance and key metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Revenue" 
          value={formattedRevenue}
          trend="12.5% vs last month"
          trendUp={true}
          icon={DollarSign}
        />
        <StatsCard 
          title="Occupancy" 
          value={`${occupancyRate}%`}
          trend="5% vs last month"
          trendUp={true}
          icon={BedDouble}
        />
        <StatsCard 
          title="Active Bookings" 
          value={activeBookings.toString()}
          trend="2 new today"
          trendUp={true}
          icon={CalendarCheck}
        />
        <StatsCard 
          title="Kitchen Orders" 
          value={pendingOrders.toString()}
          trend="High load"
          trendUp={false}
          icon={ChefHat}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border/50 rounded-2xl p-6 shadow-lg shadow-black/20">
          <h3 className="text-xl font-bold font-serif mb-6">Revenue Analytics</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `$${value}`} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--primary))' }}
                  cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="hsl(var(--primary))" fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg shadow-black/20">
          <h3 className="text-xl font-bold font-serif mb-6">Recent Activity</h3>
          <div className="space-y-6">
            {/* Mock activity feed */}
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium">New booking received for Suite 101</p>
                  <p className="text-xs text-muted-foreground mt-1">2 minutes ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
