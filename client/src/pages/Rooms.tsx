import { useState } from "react";
import { useRooms, useCreateRoom, useDeleteRoom } from "@/hooks/use-rooms";
import { StatusBadge } from "@/components/StatusBadge";
import { Loader2, Plus, Trash2, Bed } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertRoomSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// Add Zod coercion for number fields from inputs
const formSchema = insertRoomSchema.extend({
  price: z.coerce.number().min(1, "Price required"),
  capacity: z.coerce.number().min(1, "Capacity required"),
});

export default function Rooms() {
  const { data: rooms, isLoading } = useRooms();
  const { mutate: deleteRoom } = useDeleteRoom();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const CreateRoomForm = () => {
    const { mutate: createRoom, isPending } = useCreateRoom();
    const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        status: "available",
        capacity: 2,
      },
    });

    const onSubmit = (data: z.infer<typeof formSchema>) => {
      createRoom(data, {
        onSuccess: () => {
          setIsCreateOpen(false);
          toast({ title: "Room created successfully" });
        },
        onError: (error) => {
          toast({ title: "Error creating room", description: error.message, variant: "destructive" });
        },
      });
    };

    return (
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Room Number</label>
            <input {...form.register("number")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" placeholder="e.g. 101" />
            {form.formState.errors.number && <p className="text-rose-500 text-xs mt-1">{form.formState.errors.number.message}</p>}
          </div>
          <div>
             <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Type</label>
             <select {...form.register("type")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none">
               <option value="single">Single</option>
               <option value="double">Double</option>
               <option value="suite">Suite</option>
               <option value="deluxe">Deluxe</option>
             </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Price (Cents)</label>
            <input type="number" {...form.register("price")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" placeholder="20000" />
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Capacity</label>
            <input type="number" {...form.register("capacity")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" placeholder="2" />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Description</label>
          <textarea {...form.register("description")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" rows={3} placeholder="Room description..." />
        </div>
        <button disabled={isPending} className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all flex justify-center">
          {isPending ? <Loader2 className="animate-spin" /> : "Create Room"}
        </button>
      </form>
    );
  };

  if (isLoading) return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-serif font-bold text-foreground">Rooms</h1>
          <p className="text-muted-foreground mt-2">Manage hotel rooms and availability.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5">
              <Plus className="w-5 h-5" />
              Add Room
            </button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-serif">Add New Room</DialogTitle>
            </DialogHeader>
            <CreateRoomForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms?.map((room) => (
          <div key={room.id} className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg hover:border-primary/50 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <Bed className="w-6 h-6" />
              </div>
              <StatusBadge status={room.status} />
            </div>
            <h3 className="text-2xl font-serif font-bold mb-1">Room {room.number}</h3>
            <p className="text-muted-foreground uppercase text-xs tracking-wider mb-4">{room.type} • {room.capacity} Guests</p>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-6 h-10">{room.description || "No description provided."}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              <span className="text-xl font-bold font-serif">${(room.price / 100).toFixed(2)}<span className="text-xs text-muted-foreground font-sans font-normal ml-1">/ night</span></span>
              <button 
                onClick={() => {
                  if (confirm('Are you sure you want to delete this room?')) {
                    deleteRoom(room.id);
                  }
                }}
                className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {rooms?.length === 0 && (
          <div className="col-span-full text-center py-20 bg-card/50 border border-dashed border-border rounded-3xl">
            <Bed className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium text-foreground">No rooms yet</h3>
            <p className="text-muted-foreground mt-2">Get started by creating your first room.</p>
          </div>
        )}
      </div>
    </div>
  );
}
