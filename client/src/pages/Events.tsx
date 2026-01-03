import { useState } from "react";
import { useEvents, useCreateEvent } from "@/hooks/use-events";
import { Loader2, Plus, CalendarDays } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertEventSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { StatusBadge } from "@/components/StatusBadge";

const formSchema = insertEventSchema.extend({
  date: z.coerce.date(),
  capacity: z.coerce.number(),
  price: z.coerce.number(),
});

export default function Events() {
  const { data: events, isLoading } = useEvents();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { toast } = useToast();

  const CreateEventForm = () => {
    const { mutate: createEvent, isPending } = useCreateEvent();
    const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
    });

    const onSubmit = (data: z.infer<typeof formSchema>) => {
      createEvent(data, {
        onSuccess: () => {
          setIsCreateOpen(false);
          toast({ title: "Event scheduled successfully" });
        },
      });
    };

    return (
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Event Title</label>
          <input {...form.register("title")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
           {form.formState.errors.title && <p className="text-rose-500 text-xs mt-1">{form.formState.errors.title.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Type</label>
            <select {...form.register("type")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none">
              <option value="conference">Conference</option>
              <option value="wedding">Wedding</option>
              <option value="banquet">Banquet</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Date</label>
            <input type="datetime-local" {...form.register("date")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Client Name</label>
          <input {...form.register("clientName")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Capacity</label>
            <input type="number" {...form.register("capacity")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Price (cents)</label>
            <input type="number" {...form.register("price")} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary outline-none" />
          </div>
        </div>
        <button disabled={isPending} className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all flex justify-center">
          {isPending ? <Loader2 className="animate-spin" /> : "Schedule Event"}
        </button>
      </form>
    );
  };

  if (isLoading) return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-serif font-bold text-foreground">Events</h1>
          <p className="text-muted-foreground mt-2">Schedule and manage hotel events.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5">
              <Plus className="w-5 h-5" />
              Schedule Event
            </button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-serif">Schedule New Event</DialogTitle>
            </DialogHeader>
            <CreateEventForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {events?.map((event) => (
          <div key={event.id} className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg hover:border-primary/30 transition-all flex flex-col md:flex-row gap-6 items-center">
            <div className="bg-primary/10 p-4 rounded-2xl flex-shrink-0">
               <div className="text-center w-16">
                 <p className="text-xs uppercase font-bold text-primary mb-1">{format(new Date(event.date), "MMM")}</p>
                 <p className="text-3xl font-serif font-bold text-primary">{format(new Date(event.date), "d")}</p>
               </div>
            </div>
            <div className="flex-grow text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <h3 className="text-xl font-bold">{event.title}</h3>
                <StatusBadge status={event.status} />
              </div>
              <p className="text-muted-foreground text-sm">
                {event.clientName} • {event.capacity} Guests • {format(new Date(event.date), "h:mm a")}
              </p>
            </div>
            <div className="text-right flex-shrink-0">
               <p className="text-2xl font-serif font-bold">${(event.price / 100).toFixed(2)}</p>
               <p className="text-xs text-muted-foreground uppercase tracking-wider">{event.type}</p>
            </div>
          </div>
        ))}
        {events?.length === 0 && (
           <div className="text-center py-20 bg-card/50 border border-dashed border-border rounded-3xl">
             <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
             <h3 className="text-xl font-medium text-foreground">No events scheduled</h3>
             <p className="text-muted-foreground mt-2">Schedule your first event using the button above.</p>
           </div>
        )}
      </div>
    </div>
  );
}
