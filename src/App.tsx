import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  CheckCircle, 
  XCircle, 
  Upload, 
  CreditCard, 
  ShieldCheck, 
  Zap, 
  Layout, 
  LogOut, 
  ChevronRight,
  Clock,
  ExternalLink,
  AlertCircle,
  Youtube,
  DollarSign,
  Flag,
  Copy,
  Check,
  Timer,
  Users
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Toaster, toast } from "sonner";
import { cn } from "@/src/lib/utils";

const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-full text-red-400 font-black text-sm animate-pulse">
      <Timer className="w-4 h-4" />
      <span>LIMITED TIME OFFER: {minutes}:{seconds < 10 ? `0${seconds}` : seconds}</span>
    </div>
  );
};

const DynamicBackground = () => (
  <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
    <motion.div
      animate={{
        scale: [1, 1.2, 1],
        x: [0, 100, 0],
        y: [0, 50, 0],
      }}
      transition={{
        duration: 20,
        repeat: Infinity,
        ease: "linear",
      }}
      className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[120px]"
    />
    <motion.div
      animate={{
        scale: [1.2, 1, 1.2],
        x: [0, -100, 0],
        y: [0, -50, 0],
      }}
      transition={{
        duration: 25,
        repeat: Infinity,
        ease: "linear",
      }}
      className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-red-600/10 rounded-full blur-[120px]"
    />
    <motion.div
      animate={{
        opacity: [0.3, 0.6, 0.3],
      }}
      transition={{
        duration: 10,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 via-transparent to-red-500/5"
    />
  </div>
);
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged, 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp,
  getDocFromServer,
  handleFirestoreError,
  OperationType,
  type User,
  type DocumentData
} from "@/src/lib/firebase";

// --- Types ---
interface PaymentData extends DocumentData {
  id: string;
  name: string;
  email: string;
  transactionId: string;
  screenshotUrl?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: any;
  updatedAt?: any;
}

// --- Validation Schemas ---
const paymentSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email("Invalid email address"),
  confirmEmail: z.string().email("Invalid email address"),
  transactionId: z.string().min(5, "Please enter a valid Transaction ID"),
}).refine((data) => data.email === data.confirmEmail, {
  message: "Emails do not match",
  path: ["confirmEmail"],
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

// --- Components ---

const Navbar = ({ onAdminClick }: { onAdminClick: () => void }) => {
  const [clickCount, setClickCount] = useState(0);

  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount === 5) {
      onAdminClick();
      setClickCount(0);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#020617]/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div 
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={handleLogoClick}
          >
            <Zap className="w-6 h-6 text-blue-500 fill-blue-500" />
            <span className="font-bold text-xl tracking-tight text-white">USA Strategy</span>
          </div>
          <div className="flex items-center gap-4">
            <a 
              href="#checkout"
              className="bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/20"
            >
              Get Access
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

const Hero = () => (
  <section className="relative pt-40 pb-24 px-4 overflow-hidden">
    {/* Background Image/Decorations */}
    <div className="absolute inset-0 -z-10">
      <img 
        src="https://images.unsplash.com/photo-1585829365234-781fcd50c30b?q=80&w=2070&auto=format&fit=crop" 
        alt="USA Digital Growth" 
        className="absolute inset-0 w-full h-full object-cover opacity-20"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#020617]/80 to-[#020617]"></div>
      
      {/* Floating Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute top-[10%] left-[5%] w-64 h-64 bg-blue-500/20 rounded-full blur-[100px]"
        ></motion.div>
        <motion.div 
          animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute bottom-[10%] right-[5%] w-96 h-96 bg-red-500/10 rounded-full blur-[120px]"
        ></motion.div>
      </div>
    </div>

    <div className="max-w-5xl mx-auto text-center relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="mb-12">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-3xl mx-auto mb-10 rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl shadow-blue-500/20 group"
          >
            <img 
              src="https://storage.googleapis.com/static.ais.dev/szbzhln23o7bd6bouywf2h/attachments/0194e478-f7b0-7000-8000-000000000000.png" 
              alt="USA AI Bundle Banner" 
              className="w-full h-auto group-hover:scale-105 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 right-6 text-left">
              <span className="px-3 py-1 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full">New Release</span>
            </div>
          </motion.div>
          <CountdownTimer />
        </div>
        <span className="inline-block px-4 py-1.5 mb-8 text-xs font-black tracking-[0.2em] text-blue-400 uppercase bg-blue-500/10 rounded-full border border-blue-500/20 backdrop-blur-sm">
          🚀 All-In-One AI Content Bundle 2026
        </span>
        <h1 className="text-5xl md:text-8xl font-black text-white leading-[1] mb-8 tracking-tighter">
          Master USA Content with <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-red-400">
            Full AI Automation
          </span>
        </h1>
        <p className="text-lg md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
          Get <span className="text-white font-bold underline decoration-blue-500 underline-offset-4">EVERYTHING</span> — USA Strategy, 5K+ Cartoon Bundle, AI Voice & Animation tools, <span className="text-blue-400 font-bold">Faceless AI Influencer Model</span>, and Lifetime Canva Pro — All combined for just <span className="text-3xl font-black text-white ml-2">₹10</span>.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <a 
            href="#checkout"
            className="w-full sm:w-auto px-12 py-6 bg-blue-600 text-white rounded-2xl font-black text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/20 flex items-center justify-center gap-3 group"
          >
            Grab the Bundle Now <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Featured Products Mini Section */}
        <div className="mt-24 pt-12 border-t border-white/5">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-8">Latest Digital Products</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { name: "Faceless YT Guide", price: "₹299", icon: Youtube },
              { name: "AI Reels Bundle", price: "₹499", icon: Zap },
              { name: "10K+ Fonts Pack", price: "₹199", icon: Layout },
              { name: "SEO Checklist", price: "₹149", icon: ShieldCheck }
            ].map((product, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + (idx * 0.1) }}
                className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 hover:border-blue-500/30 transition-all group cursor-pointer"
              >
                <motion.div 
                  whileHover={{ scale: 1.2, rotate: 12 }}
                  className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-3 transition-colors group-hover:bg-blue-500/20"
                >
                  <product.icon className="w-5 h-5 text-blue-400" />
                </motion.div>
                <h4 className="text-sm font-bold text-white mb-1 truncate group-hover:text-blue-400 transition-colors">{product.name}</h4>
                <p className="text-xs text-blue-400 font-black">{product.price}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

const SuccessGallery = () => {
  const images = [
    {
      url: "https://storage.googleapis.com/static.ais.dev/szbzhln23o7bd6bouywf2h/attachments/0194e46d-0040-7000-8000-000000000000.png",
      title: "USA Strategy Roadmap",
      desc: "Our proven blueprint for USA channels"
    },
    {
      url: "https://storage.googleapis.com/static.ais.dev/szbzhln23o7bd6bouywf2h/attachments/0194e46d-0041-7000-8000-000000000000.png",
      title: "Student Earnings: $56,204",
      desc: "Real results from our AI automation tools"
    },
    {
      url: "https://storage.googleapis.com/static.ais.dev/szbzhln23o7bd6bouywf2h/attachments/0194e46d-0042-7000-8000-000000000000.png",
      title: "Monthly Revenue: $41,963",
      desc: "Scaling faceless channels with AI"
    },
    {
      url: "https://storage.googleapis.com/static.ais.dev/szbzhln23o7bd6bouywf2h/attachments/0194e46d-0043-7000-8000-000000000000.png",
      title: "Total Payout: $72,910",
      desc: "Passive income through USA content"
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 bg-[#020617] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
            Our Students' <span className="text-blue-500">Success Results</span>
          </h2>
          <p className="text-gray-400 text-lg font-light max-w-2xl mx-auto">
            See the real-world impact of our USA Strategy and AI Bundle. These are actual earnings from channels using our automation roadmap.
          </p>
        </div>

        <div className="relative group">
          <div className="relative h-[400px] md:h-[600px] w-full rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl shadow-blue-500/10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <img
                  src={images[currentIndex].url}
                  alt={images[currentIndex].title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <h3 className="text-2xl md:text-4xl font-black text-white mb-2">{images[currentIndex].title}</h3>
                    <p className="text-blue-400 text-lg font-medium">{images[currentIndex].desc}</p>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Dots */}
            <div className="absolute bottom-8 right-8 flex gap-2">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    "h-2 transition-all duration-300 rounded-full",
                    currentIndex === idx ? "w-8 bg-blue-500" : "w-2 bg-white/20 hover:bg-white/40"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Side Controls (Desktop) */}
          <button 
            onClick={() => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white backdrop-blur-xl opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"
          >
            <ChevronRight className="w-6 h-6 rotate-180" />
          </button>
          <button 
            onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white backdrop-blur-xl opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    {
      title: "USA Content AI Support",
      desc: "Full AI-driven strategy to dominate high-CPM USA audiences effortlessly.",
      icon: Layout,
      color: "bg-blue-500/10 text-blue-400 border-blue-500/20"
    },
    {
      title: "5K+ Cartoon Bundle",
      desc: "Massive collection of 5,000+ premium cartoon assets for viral content.",
      icon: Zap,
      color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
    },
    {
      title: "AI Voice & Animation",
      desc: "Professional AI voiceovers and animation tools for high-quality videos.",
      icon: Youtube,
      color: "bg-red-500/10 text-red-400 border-red-500/20"
    },
    {
      title: "Faceless AI Influencer",
      desc: "Create and grow viral faceless AI influencer models for passive income.",
      icon: Users,
      color: "bg-purple-500/10 text-purple-400 border-purple-500/20"
    },
    {
      title: "Lifetime Canva Pro",
      desc: "Get permanent access to Canva Pro features for all your design needs.",
      icon: ShieldCheck,
      color: "bg-green-500/10 text-green-400 border-green-500/20"
    }
  ];

  return (
    <section className="py-32 bg-[#020617] relative">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">What's Inside the Bundle?</h2>
          <p className="text-gray-400 text-lg">Everything you need to start earning in dollars.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/5 p-8 rounded-[2rem] border border-white/5 hover:border-white/10 hover:bg-white/[0.07] transition-all group cursor-default"
            >
              <motion.div 
                whileHover={{ scale: 1.15, rotate: 8 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-8 border transition-colors", f.color)}
              >
                <f.icon className="w-7 h-7" />
              </motion.div>
              <h3 className="text-xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed font-light">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Checkout = () => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const upiId = "skimraiali786-2@oksbi";

  const copyToClipboard = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    toast.success("UPI ID Copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const { register, handleSubmit, formState: { errors }, trigger, getValues, reset } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema)
  });

  const handleNext = async () => {
    const isValid = await trigger(["name", "email", "confirmEmail"]);
    const values = getValues();
    
    if (isValid && values.email !== values.confirmEmail) {
      toast.error("Emails do not match!");
      return;
    }

    if (isValid) {
      setStep(2);
    }
  };

  const handleFileChange = (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) { // ~500KB limit to stay safe with Base64 in Firestore
        toast.error("File is too large. Please upload a smaller screenshot (under 500KB).");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: PaymentFormValues) => {
    if (!screenshotBase64) {
      toast.error("Please upload a payment screenshot.");
      return;
    }
    setIsSubmitting(true);
    try {
      const paymentId = crypto.randomUUID();
      const paymentRef = doc(db, "payments", paymentId);
      
      await setDoc(paymentRef, {
        ...data,
        screenshotUrl: screenshotBase64,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setIsSuccess(true);
      toast.success("Payment submitted successfully! We will verify and email you soon.");
      reset();
      setScreenshotBase64(null);
      setStep(1);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "payments");
      toast.error("Failed to submit payment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <section id="checkout" className="py-32 px-4 relative overflow-hidden">
        <DynamicBackground />
        <div className="max-w-xl mx-auto bg-white/5 p-12 rounded-[3rem] shadow-2xl border border-white/10 text-center backdrop-blur-xl">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-24 h-24 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-500/20"
          >
            <CheckCircle className="w-12 h-12" />
          </motion.div>
          <h2 className="text-4xl font-black text-white mb-4">Success!</h2>
          <p className="text-gray-400 mb-10 text-lg leading-relaxed font-light">
            Your payment details have been submitted. Our team will verify it shortly. 
            Check your email for the access link!
          </p>
          <button 
            onClick={() => setIsSuccess(false)}
            className="bg-blue-600 text-white px-10 py-5 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20"
          >
            Back to Home
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="checkout" className="py-32 px-4 relative overflow-hidden">
      <DynamicBackground />

      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">Get Instant Access</h2>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto font-light">
            Complete the two-step process to unlock your USA Strategy roadmap.
          </p>
          
          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-6 mt-12">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all border",
              step >= 1 ? "bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-600/20" : "bg-white/5 text-gray-500 border-white/5"
            )}>1</div>
            <div className={cn("h-1 w-16 rounded-full", step >= 2 ? "bg-blue-600" : "bg-white/5")}></div>
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all border",
              step >= 2 ? "bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-600/20" : "bg-white/5 text-gray-500 border-white/5"
            )}>2</div>
          </div>
        </div>

        <div className="bg-white/5 rounded-[3rem] shadow-2xl border border-white/10 overflow-hidden backdrop-blur-xl">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="p-10 md:p-16"
              >
                <div className="max-w-md mx-auto space-y-10">
                  <div className="text-center">
                    <h3 className="text-3xl font-bold text-white mb-3">Basic Information</h3>
                    <p className="text-gray-400 font-light">Enter your details to proceed to payment.</p>
                  </div>
                  
                  <div className="space-y-8">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Full Name</label>
                      <input 
                        {...register("name")}
                        className={cn(
                          "w-full px-6 py-5 rounded-2xl border border-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none bg-white/5 text-white placeholder:text-gray-600",
                          errors.name && "border-red-500/50 bg-red-500/5"
                        )}
                        placeholder="Enter your full name"
                      />
                      {errors.name && <p className="text-red-400 text-xs mt-3 font-medium">{errors.name.message}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Email Address</label>
                      <input 
                        {...register("email")}
                        type="email"
                        className={cn(
                          "w-full px-6 py-5 rounded-2xl border border-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none bg-white/5 text-white placeholder:text-gray-600",
                          errors.email && "border-red-500/50 bg-red-500/5"
                        )}
                        placeholder="your@email.com"
                      />
                      {errors.email && <p className="text-red-400 text-xs mt-3 font-medium">{errors.email.message}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Confirm Email Address</label>
                      <input 
                        {...register("confirmEmail")}
                        type="email"
                        className={cn(
                          "w-full px-6 py-5 rounded-2xl border border-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none bg-white/5 text-white placeholder:text-gray-600",
                          errors.confirmEmail && "border-red-500/50 bg-red-500/5"
                        )}
                        placeholder="Re-enter your email"
                      />
                      {errors.confirmEmail && <p className="text-red-400 text-xs mt-3 font-medium">{errors.confirmEmail.message}</p>}
                    </div>

                    <button 
                      onClick={handleNext}
                      className="w-full py-6 bg-blue-600 text-white rounded-2xl font-black text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/20 flex items-center justify-center gap-3 group"
                    >
                      Next Step <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid md:grid-cols-2"
              >
                {/* Payment Info Side */}
                <div className="bg-blue-600 p-10 md:p-16 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                  <div className="relative z-10 space-y-10">
                    <div>
                      <h3 className="text-3xl font-black mb-3">Payment Details</h3>
                      <p className="text-blue-100 font-light">Scan the QR code and pay the exact amount.</p>
                    </div>

                    <div className="bg-white/10 p-8 rounded-[2rem] backdrop-blur-xl border border-white/20 shadow-2xl">
                      <div className="text-center mb-8">
                        <p className="text-blue-100 text-xs font-black uppercase tracking-widest mb-2">Payable Amount</p>
                        <h4 className="text-5xl font-black">₹10.00</h4>
                      </div>

                      <div className="space-y-6">
                        <div className="flex items-center justify-between bg-white/10 p-5 rounded-2xl border border-white/10 group">
                          <div className="flex items-center gap-4 overflow-hidden">
                            <CreditCard className="w-6 h-6 shrink-0 text-blue-200" />
                            <span className="font-mono text-sm truncate font-medium">{upiId}</span>
                          </div>
                          <button 
                            onClick={copyToClipboard}
                            className="p-3 hover:bg-white/20 rounded-xl transition-all shrink-0 bg-white/5"
                          >
                            {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:hidden">
                          <a 
                            href={`upi://pay?pa=${upiId}&pn=USA%20Strategy&am=10&cu=INR`}
                            className="flex flex-col items-center justify-center p-4 bg-white/10 border border-white/10 rounded-2xl hover:bg-white/20 transition-all gap-2"
                          >
                            <img src="https://www.vectorlogo.zone/logos/phonepe/phonepe-icon.svg" className="w-6 h-6" alt="PhonePe" />
                            <span className="text-[10px] font-black uppercase">PhonePe</span>
                          </a>
                          <a 
                            href={`upi://pay?pa=${upiId}&pn=USA%20Strategy&am=10&cu=INR`}
                            className="flex flex-col items-center justify-center p-4 bg-white/10 border border-white/10 rounded-2xl hover:bg-white/20 transition-all gap-2"
                          >
                            <img src="https://www.vectorlogo.zone/logos/google_pay/google_pay-icon.svg" className="w-6 h-6" alt="GPay" />
                            <span className="text-[10px] font-black uppercase">GPay</span>
                          </a>
                          <a 
                            href={`upi://pay?pa=${upiId}&pn=USA%20Strategy&am=10&cu=INR`}
                            className="flex flex-col items-center justify-center p-4 bg-white/10 border border-white/10 rounded-2xl hover:bg-white/20 transition-all gap-2"
                          >
                            <img src="https://www.vectorlogo.zone/logos/paytm/paytm-icon.svg" className="w-6 h-6" alt="Paytm" />
                            <span className="text-[10px] font-black uppercase">Paytm</span>
                          </a>
                          <a 
                            href={`upi://pay?pa=${upiId}&pn=USA%20Strategy&am=10&cu=INR`}
                            className="flex flex-col items-center justify-center p-4 bg-white/10 border border-white/10 rounded-2xl hover:bg-white/20 transition-all gap-2"
                          >
                            <Zap className="w-6 h-6 text-blue-400" />
                            <span className="text-[10px] font-black uppercase">UPI App</span>
                          </a>
                        </div>

                        <div className="bg-white p-6 rounded-[2rem] shadow-2xl text-center transform transition-transform hover:scale-[1.02]">
                          <img 
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${upiId}%26pn=USA%20Strategy%26am=10%26cu=INR`}
                            alt="Payment QR"
                            className="w-full aspect-square rounded-xl mb-4"
                          />
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Scan with any UPI App</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 p-5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                      <AlertCircle className="w-6 h-6 text-blue-200 shrink-0 mt-0.5" />
                      <p className="text-sm text-blue-100 leading-relaxed font-light">
                        After payment, enter the Transaction ID and upload the screenshot on the right.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form Side */}
                <div className="p-10 md:p-16 bg-[#020617]">
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Transaction ID</label>
                      <input 
                        {...register("transactionId")}
                        className={cn(
                          "w-full px-6 py-5 rounded-2xl border border-white/10 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none bg-white/5 text-white placeholder:text-gray-600",
                          errors.transactionId && "border-red-500/50 bg-red-500/5"
                        )}
                        placeholder="Enter 12-digit ID"
                      />
                      {errors.transactionId && <p className="text-red-400 text-xs mt-3 font-medium">{errors.transactionId.message}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Payment Screenshot</label>
                      <div className="relative">
                        <input 
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          id="screenshot-upload"
                        />
                        <label 
                          htmlFor="screenshot-upload"
                          className={cn(
                            "w-full p-10 rounded-[2rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-blue-500/50 hover:bg-white/5 transition-all group",
                            screenshotBase64 && "border-green-500/50 bg-green-500/5"
                          )}
                        >
                          {screenshotBase64 ? (
                            <>
                              <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center border border-green-500/20">
                                <CheckCircle className="w-8 h-8" />
                              </div>
                              <span className="text-sm font-black text-green-400">Screenshot Uploaded</span>
                            </>
                          ) : (
                            <>
                              <div className="w-16 h-16 bg-white/5 text-gray-500 rounded-full flex items-center justify-center group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-all border border-white/5">
                                <Upload className="w-8 h-8" />
                              </div>
                              <div className="text-center">
                                <span className="text-sm font-black text-white block mb-1">Click to upload</span>
                                <span className="text-xs text-gray-500">Max size: 800KB</span>
                              </div>
                            </>
                          )}
                        </label>
                      </div>
                    </div>

                    <div className="pt-6 space-y-6">
                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-6 bg-blue-600 text-white rounded-2xl font-black text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                      >
                        {isSubmitting ? "Processing..." : "Confirm Payment"}
                      </button>
                      <button 
                        type="button"
                        onClick={() => setStep(1)}
                        className="w-full py-4 text-gray-500 font-black text-sm uppercase tracking-widest hover:text-white transition-colors"
                      >
                        Go Back
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

const AdminPanel = ({ onBack }: { onBack: () => void }) => {
  const [user, setUser] = useState<User | null>(null);
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Check if user is admin - strictly only the owner's email
        const isDefaultAdmin = u.email === "skimraiali786@gmail.com";
        setIsAdminUser(isDefaultAdmin);
        setIsEmailVerified(u.emailVerified);
      } else {
        setIsAdminUser(false);
        setIsEmailVerified(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && isAdminUser) {
      const q = query(collection(db, "payments"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PaymentData));
        setPayments(data);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, "payments");
      });
      return () => unsubscribe();
    }
  }, [user, isAdminUser]);

  const handleLogin = async (e: any) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Logged in successfully");
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/operation-not-allowed') {
        toast.error("Email/Password login is DISABLED in Firebase. Please enable it in the Firebase Console (Authentication > Sign-in method).", { duration: 6000 });
      } else if (error.code === 'auth/user-not-found') {
        toast.error("Admin account not found. Please contact support.");
      } else if (error.code === 'auth/wrong-password') {
        toast.error("Incorrect password.");
      } else {
        toast.error("Login failed. Check your credentials.");
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => auth.signOut();

  const [isTestingEmail, setIsTestingEmail] = useState(false);

  const testEmailConfig = async () => {
    setIsTestingEmail(true);
    try {
      const response = await fetch("/api/send-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: user?.email || "test@example.com", 
          name: "Admin Test" 
        }),
      });

      if (response.ok) {
        toast.success("Test email sent! Check your inbox.");
      } else {
        const errorData = await response.json();
        toast.error(`Config Error: ${errorData.error || "Check your EMAIL_APP_PASSWORD"}`);
      }
    } catch (e) {
      toast.error("Failed to connect to server. Is the dev server running?");
    } finally {
      setIsTestingEmail(false);
    }
  };

  const updateStatus = async (id: string, status: 'accepted' | 'rejected') => {
    try {
      const payment = payments.find(p => p.id === id);
      if (!payment) return;

      await updateDoc(doc(db, "payments", id), {
        status,
        updatedAt: serverTimestamp()
      });
      
      toast.success(`Payment ${status}`);
      
      if (status === 'accepted') {
        toast.loading("Sending automated email...", { id: "email-toast" });
        
        // Call backend to send the email automatically
        try {
          const response = await fetch("/api/send-link", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              email: payment.email, 
              name: payment.name 
            }),
          });

          if (response.ok) {
            toast.success("Email sent successfully to customer!", { id: "email-toast" });
          } else {
            const errorData = await response.json();
            toast.error(`Email failed: ${errorData.error || "Unknown error"}`, { id: "email-toast" });
          }
        } catch (e) {
          console.error("Auto-email failed:", e);
          toast.error("Failed to connect to email server.", { id: "email-toast" });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `payments/${id}`);
      toast.error("Update failed");
    }
  };

  if (loading) return <div className="min-h-screen bg-[#020617] flex items-center justify-center text-white">Loading...</div>;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617] p-4">
        <div className="max-w-md w-full bg-white/5 p-10 rounded-[3rem] shadow-2xl border border-white/10 backdrop-blur-xl">
          <div className="text-center mb-8">
            <ShieldCheck className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h2 className="text-3xl font-black text-white">Admin Access</h2>
            <p className="text-gray-400 font-light mt-2">Only the authorized administrator can login.</p>
          </div>
          
          <button 
            onClick={async () => {
              try {
                await signInWithPopup(auth, googleProvider);
                toast.success("Logged in successfully");
              } catch (error) {
                console.error(error);
                toast.error("Login failed. Please use your authorized Google account.");
              }
            }}
            className="w-full py-5 bg-white/5 border border-white/10 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-white/10 hover:border-blue-500/50 transition-all text-white shadow-xl"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Login with Google
          </button>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <button onClick={onBack} className="text-gray-500 hover:text-white transition-colors text-sm font-medium uppercase tracking-widest">Back to Website</button>
          </div>
        </div>
      </div>
    );
  }

  if (isAdminUser && !isEmailVerified) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white/5 p-10 rounded-[3rem] border border-white/10 text-center backdrop-blur-xl">
          <div className="w-20 h-20 bg-amber-500/20 text-amber-400 rounded-full flex items-center justify-center mx-auto mb-8 border border-amber-500/20">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-white mb-4">Verify Your Email</h2>
          <p className="text-gray-400 mb-8 leading-relaxed font-light">
            Your email <span className="text-white font-medium">{user.email}</span> is not verified. 
            Please check your inbox and click the verification link to access the Admin Panel.
          </p>
          <div className="space-y-4">
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-5 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20"
            >
              I've Verified My Email
            </button>
            <button 
              onClick={() => auth.signOut()}
              className="w-full py-4 text-gray-500 font-bold hover:text-white transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdminUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617] p-4">
        <div className="max-w-md w-full bg-white/5 p-10 rounded-[3rem] shadow-2xl border border-white/10 text-center backdrop-blur-xl">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white mb-2">Access Denied</h2>
          <p className="text-gray-400 mb-10 font-light">You do not have admin privileges. Contact the owner if this is an error.</p>
          <div className="space-y-4">
            <button onClick={handleLogout} className="w-full py-4 bg-red-500/10 text-red-500 rounded-2xl font-bold hover:bg-red-500/20 transition-all">Logout</button>
            <button onClick={onBack} className="w-full py-4 text-gray-500 hover:text-white transition-colors font-medium text-sm uppercase tracking-widest">Back to Website</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-gray-100 relative overflow-hidden">
      <DynamicBackground />
      <header className="bg-[#020617]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="p-3 hover:bg-white/5 rounded-2xl transition-all text-gray-400 hover:text-white">
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <h1 className="font-black text-2xl tracking-tight text-white">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-sm text-gray-500 hidden sm:inline font-light">{user.email}</span>
            <button onClick={handleLogout} className="p-3 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all">
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid gap-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-white">Payment Requests ({payments.length})</h2>
            <div className="flex items-center gap-4">
              <button 
                onClick={testEmailConfig}
                disabled={isTestingEmail}
                className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all text-blue-400 disabled:opacity-50"
              >
                {isTestingEmail ? "Testing..." : "Test Email Config"}
              </button>
              <div className="flex gap-3">
                <span className="px-4 py-1.5 bg-amber-500/10 text-amber-400 rounded-full text-xs font-black uppercase tracking-widest border border-amber-500/20">
                  {payments.filter(p => p.status === 'pending').length} Pending
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-[2.5rem] shadow-2xl border border-white/10 overflow-hidden backdrop-blur-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">User</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">Transaction ID</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">Screenshot</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">Date</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-white">{p.name}</span>
                          <span className="text-xs text-gray-500 font-light">{p.email}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3 group/tid">
                          <code className="bg-white/5 px-3 py-1.5 rounded-lg text-sm font-mono text-blue-400 border border-white/5">{p.transactionId}</code>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(p.transactionId);
                              toast.success("ID Copied!");
                            }}
                            className="p-2 hover:bg-white/10 rounded-lg transition-all opacity-0 group-hover/tid:opacity-100 text-gray-500 hover:text-white"
                            title="Copy ID"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        {p.screenshotUrl ? (
                          <div 
                            onClick={() => setSelectedImage(p.screenshotUrl!)}
                            className="relative w-20 h-20 rounded-xl overflow-hidden cursor-pointer border border-white/10 hover:border-blue-500/50 transition-all group/img"
                          >
                            <img 
                              src={p.screenshotUrl} 
                              alt="SS" 
                              className="w-full h-full object-cover group-hover/img:scale-110 transition-transform"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                              <ExternalLink className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-600 text-xs italic">No SS</span>
                        )}
                      </td>
                      <td className="px-8 py-6">
                        <span className={cn(
                          "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                          p.status === 'pending' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : 
                          p.status === 'accepted' ? "bg-green-500/10 text-green-400 border-green-500/20" : 
                          "bg-red-500/10 text-red-400 border-red-500/20"
                        )}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-sm text-gray-500 font-light">
                        {p.createdAt?.toDate().toLocaleDateString()}
                      </td>
                      <td className="px-8 py-6 text-right">
                        {p.status === 'pending' ? (
                          <div className="flex justify-end gap-3">
                            <button 
                              onClick={() => updateStatus(p.id, 'accepted')}
                              className="p-3 bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white rounded-xl transition-all border border-green-500/20"
                              title="Accept"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => updateStatus(p.id, 'rejected')}
                              className="p-3 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-500/20"
                              title="Reject"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-3">
                            {p.status === 'accepted' && (
                              <a 
                                href={`mailto:${p.email}?subject=Your USA Strategy Access&body=Hello ${p.name}, your payment has been verified. Here is your access link: https://drive.google.com/drive/folders/1duwxh379MNnPhUjk7WTkOpT4nO5H2y0W`}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl transition-all text-xs font-bold border border-blue-500/20"
                              >
                                Send Email
                              </a>
                            )}
                            <span className="text-xs text-gray-600 font-light italic">Processed</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {payments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <Clock className="w-12 h-12 text-gray-700" />
                          <p className="text-gray-500 font-light">No payment requests found yet.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Image Preview Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-10 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full max-h-full flex items-center justify-center"
            >
              <img 
                src={selectedImage} 
                alt="Full Screenshot" 
                className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10"
                referrerPolicy="no-referrer"
              />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-12 right-0 text-white/50 hover:text-white transition-colors flex items-center gap-2 font-bold"
              >
                Close <XCircle className="w-6 h-6" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<'landing' | 'admin'>('landing');

  return (
    <div className="min-h-screen bg-[#020617] font-sans text-gray-100 selection:bg-blue-500/30 selection:text-white">
      <Toaster position="top-center" richColors />
      
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Navbar onAdminClick={() => setView('admin')} />
            <Hero />
            <SuccessGallery />
            <Features />
            <Checkout />
            
            <footer className="py-12 border-t border-gray-100 text-center text-gray-500 text-sm">
              <div className="max-w-7xl mx-auto px-4">
                <p>© 2026 USA Content Strategy. All rights reserved.</p>
                <div className="mt-4 flex justify-center gap-6">
                  <a href="#" className="hover:text-gray-900">Terms</a>
                  <a href="#" className="hover:text-gray-900">Privacy</a>
                  <a href="#" className="hover:text-gray-900">Support</a>
                </div>
              </div>
            </footer>
          </motion.div>
        ) : (
          <motion.div
            key="admin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AdminPanel onBack={() => setView('landing')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
