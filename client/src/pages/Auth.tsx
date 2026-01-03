import { useState } from "react";
import { useLogin, useRegister, useUser } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const authSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = authSchema.extend({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Invalid email"),
});

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const { mutate: login, isPending: isLoggingIn } = useLogin();
  const { mutate: register, isPending: isRegistering } = useRegister();
  const { data: user } = useUser();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  if (user) {
    setLocation("/");
    return null;
  }

  const LoginForm = () => {
    const form = useForm<z.infer<typeof authSchema>>({
      resolver: zodResolver(authSchema),
    });

    const onSubmit = (data: z.infer<typeof authSchema>) => {
      login(data, {
        onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
      });
    };

    return (
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Username</label>
          <input
            {...form.register("username")}
            className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            placeholder="Enter your username"
          />
          {form.formState.errors.username && <p className="text-rose-500 text-xs mt-1 ml-1">{form.formState.errors.username.message}</p>}
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Password</label>
          <input
            {...form.register("password")}
            type="password"
            className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            placeholder="••••••••"
          />
          {form.formState.errors.password && <p className="text-rose-500 text-xs mt-1 ml-1">{form.formState.errors.password.message}</p>}
        </div>
        <button
          disabled={isLoggingIn}
          type="submit"
          className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
        </button>
      </form>
    );
  };

  const RegisterForm = () => {
    const form = useForm<z.infer<typeof registerSchema>>({
      resolver: zodResolver(registerSchema),
    });

    const onSubmit = (data: z.infer<typeof registerSchema>) => {
      register(data, {
        onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
      });
    };

    return (
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Name</label>
            <input
              {...form.register("name")}
              className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="Full Name"
            />
            {form.formState.errors.name && <p className="text-rose-500 text-xs mt-1 ml-1">{form.formState.errors.name.message}</p>}
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Username</label>
            <input
              {...form.register("username")}
              className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="Username"
            />
             {form.formState.errors.username && <p className="text-rose-500 text-xs mt-1 ml-1">{form.formState.errors.username.message}</p>}
          </div>
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Email</label>
          <input
            {...form.register("email")}
            type="email"
            className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            placeholder="email@example.com"
          />
           {form.formState.errors.email && <p className="text-rose-500 text-xs mt-1 ml-1">{form.formState.errors.email.message}</p>}
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground ml-1">Password</label>
          <input
            {...form.register("password")}
            type="password"
            className="w-full mt-1.5 px-4 py-3 rounded-xl bg-background/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            placeholder="••••••••"
          />
           {form.formState.errors.password && <p className="text-rose-500 text-xs mt-1 ml-1">{form.formState.errors.password.message}</p>}
        </div>
        <button
          disabled={isRegistering}
          type="submit"
          className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          {isRegistering ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
        </button>
      </form>
    );
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Visual Side */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-[url('https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center relative">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-serif font-bold tracking-tighter">Lumina.</h1>
        </div>
        <div className="relative z-10 max-w-lg">
          <blockquote className="text-3xl font-serif font-medium leading-tight text-white">
            "The essence of luxury is not just in the design, but in the seamless experience of hospitality."
          </blockquote>
          <p className="mt-4 text-white/60">Manage your hotel with elegance and efficiency.</p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold font-serif">{isLogin ? "Welcome Back" : "Join the Team"}</h2>
            <p className="text-muted-foreground mt-2">
              {isLogin ? "Enter your credentials to access the dashboard." : "Create your account to get started."}
            </p>
          </div>

          <div className="bg-card p-8 rounded-3xl border border-border/50 shadow-2xl shadow-black/20">
            {isLogin ? <LoginForm /> : <RegisterForm />}
            
            <div className="mt-6 text-center">
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
