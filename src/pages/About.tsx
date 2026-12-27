"use client";

import { useEffect, useRef, useState } from "react";
import {
  type AnimationPlaybackControls,
  useMotionValue,
  useInView,
  animate,
} from "framer-motion";
import Layout from "@/components/layout/Layout";
import SectionHeading from "@/components/ui/SectionHeading";
import trainingImage from "@/assets/training-room.jpg";
import {
  Heart,
  Shield,
  Award,
  TrendingUp,
  Users,
  CheckCircle,
  Lightbulb,
  Lock,
  Target,
  Eye,
  Compass,
} from "lucide-react";

import MotionSection from "@/lib/animations/MotionSection";
import MotionDiv from "@/lib/animations/MotionDiv";
import { fadeUp, scaleIn } from "@/lib/animations/variants";

/* =========================================
   RE-TRIGGERING COUNT UP COMPONENT
========================================= */

type CountUpProps = {
  from?: number;
  to: number;
  duration?: number;
  suffix?: string;
};

const CountUp = ({ from = 0, to, duration = 2, suffix = "" }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement | null>(null);

  const isInView = useInView(ref, {
    amount: 0.6,
  });

  const motionValue = useMotionValue(from);

  const [display, setDisplay] = useState(String(from));

  useEffect(() => {
    let controls: AnimationPlaybackControls | undefined;

    if (isInView) {
      motionValue.set(from);
      controls = animate(motionValue, to, {
        duration,
        ease: "easeOut",
      });
    } else {
      motionValue.set(from);
    }

    return () => controls?.stop();
  }, [isInView, from, to, duration, motionValue]);

  useEffect(() => {
    const unsubscribe = motionValue.on("change", (latest) => {
      setDisplay(Math.floor(latest).toLocaleString());
    });
    return unsubscribe;
  }, [motionValue]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
};

/* =========================================
   DATA
========================================= */

const values = [
  { icon: Heart, label: "Integrity", desc: "We uphold the highest ethical standards in every engagement." },
  { icon: Shield, label: "Professionalism", desc: "Excellence in delivery, communication, and professional conduct." },
  { icon: Award, label: "Excellence", desc: "Continuous pursuit of quality and impact in every service." },
  { icon: CheckCircle, label: "Accountability", desc: "We take ownership and stand behind the work we deliver." },
  { icon: Lightbulb, label: "Innovation", desc: "Practical, forward-thinking solutions to evolving challenges." },
  { icon: Lock, label: "Confidentiality", desc: "Trust safeguarded by discretion and professional confidentiality." },
  { icon: Users, label: "Client Focus", desc: "Tailored support centred on client needs and outcomes." },
];

const whyAdrac = [
  "Deep technical expertise",
  "Strong understanding of regulators and industry expectations",
  "Practical, implementable solutions",
  "High-quality training and advisory support",
  "Professional confidentiality and integrity",
  "Timely and client-focused service delivery",
  "Strong understanding of both public and private sector environments",
];

const stats = [
  { num: 500, label: "Training Programmes" },
  { num: 15000, label: "Professionals Trained" },
  { num: 200, label: "Corporate Clients" },
  { num: 20, label: "Years of Experience" },
];

/* =========================================
   ABOUT PAGE
========================================= */

const About = () => (
  <Layout>
    {/* HERO */}
    <MotionSection className="relative py-24 md:py-32 overflow-hidden" variant={fadeUp}>
      <img
        src={trainingImage}
        alt="ADRAC training"
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="hero-overlay absolute inset-0" />

      <div className="relative z-10 container mx-auto px-4 lg:px-8 text-center">
        <h1 className="text-4xl md:text-5xl font-heading font-bold text-primary-foreground mb-4">
          About ADRAC
        </h1>
        <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto">
          A leading professional services firm building institutional capacity
          across Nigeria.
        </p>
      </div>
    </MotionSection>

    {/* WHO WE ARE */}
    <MotionSection
      variant={fadeUp}
      className="section-padding bg-background"
    >
      <div className="container-narrow mx-auto">
        <SectionHeading title="Who We Are" centered={false} />

        <p className="text-muted-foreground leading-relaxed mb-4">
          ADRAC Professional Services Consulting is a leading professional
          services and management consulting firm providing high-quality
          advisory, training, assurance, compliance, financial reporting,
          tax, governance, and public financial management services to both
          public and private sector organisations.
        </p>

        <p className="text-muted-foreground leading-relaxed mb-4">
          The firm is built on a strong foundation of technical excellence,
          integrity, professionalism, and practical experience. ADRAC works
          with ministries, departments, agencies, regulators, financial
          institutions, private companies, development-focused organisations,
          and professional bodies to strengthen financial management, improve
          reporting quality, build institutional capacity, manage risk, and
          support sustainable growth.
        </p>

        <p className="text-muted-foreground leading-relaxed">
          ADRAC combines deep technical knowledge with practical
          implementation experience. We understand not only what standards
          and regulations require, but also the realities organisations face
          in implementing them.
        </p>
      </div>
    </MotionSection>

    {/* VISION & MISSION */}
    <MotionSection variant={fadeUp} className="section-padding bg-surface">
      <div className="container-narrow mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <MotionDiv variant={scaleIn} className="bg-card border border-border rounded-xl p-8">
          <Eye className="w-10 h-10 text-primary mb-4" />
          <h3 className="text-2xl font-heading font-bold mb-3">Vision</h3>
          <p className="text-muted-foreground leading-relaxed">
            To be a leading and trusted professional services firm delivering
            practical, innovative, and world-class solutions that strengthen
            organisations and build lasting value.
          </p>
        </MotionDiv>
        <MotionDiv variant={scaleIn} className="bg-card border border-border rounded-xl p-8">
          <Compass className="w-10 h-10 text-primary mb-4" />
          <h3 className="text-2xl font-heading font-bold mb-3">Mission</h3>
          <p className="text-muted-foreground leading-relaxed">
            To support organisations in achieving excellence in financial
            reporting, governance, financial management, compliance, and
            institutional development through practical advisory services,
            high-impact training, and professional support.
          </p>
        </MotionDiv>
      </div>
    </MotionSection>

    {/* CORE VALUES */}
    <MotionSection
      variant={fadeUp}
      className="section-padding bg-background"
    >
      <div className="container-narrow mx-auto">
        <SectionHeading
          title="Core Values"
          subtitle="The principles that guide everything we do."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v) => (
            <MotionDiv
              key={v.label}
              variant={scaleIn}
              className="bg-card border border-border rounded-xl p-6 text-center hover:shadow-md transition-all"
            >
              <v.icon className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-heading font-semibold mb-1">
                {v.label}
              </h3>
              <p className="text-xs text-muted-foreground">
                {v.desc}
              </p>
            </MotionDiv>
          ))}
        </div>
      </div>
    </MotionSection>

    {/* WHY ADRAC */}
    <MotionSection variant={fadeUp} className="section-padding bg-surface">
      <div className="container-narrow mx-auto">
        <SectionHeading
          title="Why ADRAC"
          subtitle="What distinguishes ADRAC is our ability to combine strong technical knowledge with practical experience and implementation support."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {whyAdrac.map((item) => (
            <MotionDiv
              key={item}
              variant={scaleIn}
              className="flex items-start gap-3 bg-card border border-border rounded-lg p-5"
            >
              <Target className="w-5 h-5 text-gold shrink-0 mt-0.5" />
              <p className="text-sm text-foreground">{item}</p>
            </MotionDiv>
          ))}
        </div>
        <p className="text-muted-foreground leading-relaxed mt-8 text-center italic">
          We do not provide generic recommendations. We provide solutions that
          are tailored, practical, realistic, and designed to produce results.
        </p>
      </div>
    </MotionSection>

    {/* TRACK RECORD */}
    <MotionSection
      variant={fadeUp}
      className="section-padding bg-primary"
    >
      <div className="container-narrow mx-auto text-center">
        <SectionHeading title="Our Track Record" light />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <MotionDiv key={stat.label} variant={scaleIn}>
              <p className="text-3xl md:text-4xl font-heading font-bold text-gold">
                <CountUp to={stat.num} suffix="+" />
              </p>
              <p className="text-sm text-primary-foreground/70 mt-1">
                {stat.label}
              </p>
            </MotionDiv>
          ))}
        </div>
      </div>
    </MotionSection>
  </Layout>
);

export default About;
