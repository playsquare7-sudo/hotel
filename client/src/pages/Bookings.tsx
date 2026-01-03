import { useState } from "react";
import { useBookings, useCreateBooking } from "@/hooks/use-bookings";
import { useRooms } from "@/hooks/use-rooms";
import { StatusBadge } from "@/components/StatusBadge";
import { Loader2, Plus, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertBookingSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const formSchema = insertBookingSchema.extend({
  roomId: z.coerce.number(),
  totalPrice: z.coerce.number(),
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
});

export default function Bookings() {
  const { data: bookings, isLoading } = useBookings();
  const { data: rooms } = useRooms();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { toast } = useToast();

  const CreateBookingForm = () => {
    const { mutate: createBooking, isPending } = useCreateBooking();
    const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
    });

    const onSubmit = (data: z.infer<typeof formSchema>) => {
      createBooking(data, {
        onSuccess: () => {
          setIsCreateOpen(false);
          toast({ title: "Booking created successfully" });
        },
        onError: (error) => {
          toast({ title: "Error creating booking", description: error.message, variant: "destructive" });
        },
      });
    };

    return (
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Guest Name</label>
          <input {...form.register("guestName")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          {form.formState.errors.guestName && <p className="text-rose-500 text-xs mt-1">{form.formState.errors.guestName.message}</p>}
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Guest Email</label>
          <input type="email" {...form.register("guestEmail")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Room</label>
            <select {...form.register("roomId")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none">
              <option value="">Select Room</option>
              {rooms?.map(room => (
                <option key={room.id} value={room.id}>Room {room.number} ({room.type})</option>
              ))}
            </select>
             {form.formState.errors.roomId && <p className="text-rose-500 text-xs mt-1">{form.formState.errors.roomId.message}</p>}
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Total Price (cents)</label>
            <input type="number" {...form.register("totalPrice")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Check In</label>
            <input type="date" {...form.register("checkIn")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Check Out</label>
            <input type="date" {...form.register("checkOut")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          </div>
        </div>
        <button disabled={isPending} className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all flex justify-center">
          {isPending ? <Loader2 className="animate-spin" /> : "Confirm Booking"}
        </button>
      </form>
    );
  };

  if (isLoading) return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-serif font-bold text-foreground">Bookings</h1>
          <p className="text-muted-foreground mt-2">View and manage guest reservations.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5">
              <Plus className="w-5 h-5" />
              New Booking
            </button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-serif">New Reservation</DialogTitle>
            </DialogHeader>
            <CreateBookingForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border border-border/50 rounded-2xl shadow-lg shadow-black/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border/50">
                <th className="p-6 font-medium text-muted-foreground text-xs uppercase tracking-wider">Guest</th>
                <th className="p-6 font-medium text-muted-foreground text-xs uppercase tracking-wider">Room</th>
                <th className="p-6 font-medium text-muted-foreground text-xs uppercase tracking-wider">Dates</th>
                <th className="p-6 font-medium text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                <th className="p-6 font-medium text-muted-foreground text-xs uppercase tracking-wider text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {bookings?.map((booking) => (
                <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-6">
                    <p className="font-bold text-foreground">{booking.guestName}</p>
                    <p className="text-xs text-muted-foreground">{booking.guestEmail}</p>
                  </td>
                  <td className="p-6 text-sm">
                    {rooms?.find(r => r.id === booking.roomId)?.number || `#${booking.roomId}`}
                  </td>
                  <td className="p-6 text-sm text-muted-foreground">
                    {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d, yyyy")}
                  </td>
                  <td className="p-6">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="p-6 text-right font-mono font-medium">
                    ${(booking.totalPrice / 100).toFixed(2)}
                  </td>
                </tr>
              ))}
              {bookings?.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-muted-foreground">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
