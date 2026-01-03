import { useState } from "react";
import { useMenu, useCreateMenuItem, useOrders } from "@/hooks/use-restaurant";
import { Loader2, Plus, Utensils } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertMenuItemSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { StatusBadge } from "@/components/StatusBadge";

const formSchema = insertMenuItemSchema.extend({
  price: z.coerce.number(),
});

export default function Restaurant() {
  const { data: menuItems, isLoading: menuLoading } = useMenu();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { toast } = useToast();

  const CreateMenuForm = () => {
    const { mutate: createItem, isPending } = useCreateMenuItem();
    const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
    });

    const onSubmit = (data: z.infer<typeof formSchema>) => {
      createItem(data, {
        onSuccess: () => {
          setIsCreateOpen(false);
          toast({ title: "Item added to menu" });
        },
      });
    };

    return (
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Name</label>
          <input {...form.register("name")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          {form.formState.errors.name && <p className="text-rose-500 text-xs mt-1">{form.formState.errors.name.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Category</label>
            <select {...form.register("category")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none">
              <option value="starter">Starter</option>
              <option value="main">Main Course</option>
              <option value="dessert">Dessert</option>
              <option value="beverage">Beverage</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Price (cents)</label>
            <input type="number" {...form.register("price")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Description</label>
          <textarea {...form.register("description")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" rows={3} />
        </div>
        <button disabled={isPending} className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all flex justify-center">
          {isPending ? <Loader2 className="animate-spin" /> : "Add Item"}
        </button>
      </form>
    );
  };

  if (menuLoading || ordersLoading) return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-serif font-bold text-foreground">Restaurant & Bar</h1>
          <p className="text-muted-foreground mt-2">Manage menu items and kitchen orders.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5">
              <Plus className="w-5 h-5" />
              Add Menu Item
            </button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-serif">Add Menu Item</DialogTitle>
            </DialogHeader>
            <CreateMenuForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Menu Section */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-serif font-bold">Menu Items</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {menuItems?.map((item) => (
              <div key={item.id} className="bg-card border border-border/50 rounded-xl p-5 hover:border-primary/50 transition-colors flex gap-4">
                <div className="h-16 w-16 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                  <Utensils className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <div className="flex justify-between items-start w-full">
                     <h3 className="font-bold text-lg">{item.name}</h3>
                     <span className="font-mono text-primary font-bold">${(item.price / 100).toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">{item.category}</p>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Orders Section */}
        <div className="bg-card border border-border/50 rounded-2xl p-6 h-fit shadow-lg shadow-black/20">
          <h2 className="text-2xl font-serif font-bold mb-6">Active Orders</h2>
          <div className="space-y-4">
            {orders?.map((order) => (
              <div key={order.id} className="border-b border-border/50 pb-4 last:border-0 last:pb-0">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold">Table {order.tableNumber}</span>
                  <StatusBadge status={order.status} />
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                   {/* In a real app, parse the JSON items */}
                   <p>{(order.items as any[]).length} items ordered</p>
                </div>
                <div className="mt-2 text-right font-mono font-medium">
                  Total: ${(order.totalAmount / 100).toFixed(2)}
                </div>
              </div>
            ))}
            {orders?.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No active orders</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
