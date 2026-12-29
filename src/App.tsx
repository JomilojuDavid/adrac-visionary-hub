import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./pages/About"));
const Services = lazy(() => import("./pages/Services"));
const Training = lazy(() => import("./pages/Training"));
const Contact = lazy(() => import("./pages/Contact"));
const FounderProfile = lazy(() => import("./pages/FounderProfile"));
const Insights = lazy(() => import("./pages/Insights"));
const CaseStudies = lazy(() => import("./pages/CaseStudies"));
const Collaborations = lazy(() => import("./pages/Collaborations"));
const AdracBusinessSchool = lazy(() => import("./pages/AdracBusinessSchool"));
const DefactConsult = lazy(() => import("./pages/DefactConsult"));
const DefactConfywills = lazy(() => import("./pages/DefactConfywills"));
const CalebsApartments = lazy(() => import("./pages/CalebsApartments"));
const BookCalebsApartments = lazy(() => import("./pages/BookCalebsApartments"));
const TrainingRegistration = lazy(() => import("./pages/TrainingRegistration"));
const MediaGallery = lazy(() => import("./pages/MediaGallery"));
const Careers = lazy(() => import("./pages/Careers"));
const JobListings = lazy(() => import("./pages/JobListings"));
const PostJob = lazy(() => import("./pages/PostJob"));
const JobDetail = lazy(() => import("./pages/JobDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AccaTrainingContinuation = lazy(() => import("./pages/AccaTrainingContinuation"));
const AccaTrainingAdmin = lazy(() => import("./pages/AccaTrainingAdmin"));

const queryClient = new QueryClient();

const HashScroll = () => {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    let attempts = 0;
    let timer: number;
    const scrollToHash = () => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ block: "start" });
      } else if (attempts < 20) {
        attempts += 1;
        timer = window.setTimeout(scrollToHash, 50);
      }
    };
    timer = window.setTimeout(scrollToHash, 50);
    return () => window.clearTimeout(timer);
  }, [location.hash, location.pathname]);

  return null;
};

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    if (!mediaQuery.matches) return;

    const handlePointerMove = (event: PointerEvent) => {
      setPosition({ x: event.clientX, y: event.clientY });
      setVisible(true);
    };
    const handlePointerLeave = () => setVisible(false);

    window.addEventListener("pointermove", handlePointerMove);
    document.documentElement.classList.add("custom-cursor-active");
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.classList.remove("custom-cursor-active");
      document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  return (
    <span
      aria-hidden="true"
      className={`custom-cursor-dot${visible ? " is-visible" : ""}`}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
    />
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <CustomCursor />
      <BrowserRouter>
        <HashScroll />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/training" element={<Training />} />
            <Route path="/training/register/:trainingId" element={<TrainingRegistration />} />
            <Route path="/training/acca-sustainability/continue" element={<AccaTrainingContinuation />} />
            <Route path="/admin/acca-training" element={<AccaTrainingAdmin />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/founder" element={<FounderProfile />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/case-studies" element={<CaseStudies />} />
            <Route path="/collaborations" element={<Collaborations />} />
            <Route path="/adrac-business-school" element={<AdracBusinessSchool />} />
            <Route path="/defact-consult" element={<DefactConsult />} />
            <Route path="/defact-confywills" element={<DefactConfywills />} />
            <Route path="/calebs-apartments" element={<CalebsApartments />} />
            <Route path="/calebs-apartments/book" element={<BookCalebsApartments />} />
            <Route path="/media-gallery" element={<MediaGallery />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/jobs" element={<JobListings />} />
            <Route path="/jobs/post" element={<PostJob />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
