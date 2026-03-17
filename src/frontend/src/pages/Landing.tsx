import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Award,
  BookOpen,
  ChevronDown,
  GraduationCap,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ParticleCanvas from "../components/ParticleCanvas";

gsap.registerPlugin(ScrollTrigger);

const milestones = [
  {
    year: "2020",
    title: "Founded",
    desc: "LAIA Foundation was established with a vision to transform education for underprivileged students.",
  },
  {
    year: "2021",
    title: "First 100 Students",
    desc: "Reached our first century of enrolled students across 8th and 10th standards.",
  },
  {
    year: "2022",
    title: "Digital Platform Launch",
    desc: "Launched our interactive digital learning platform with personalized study plans.",
  },
  {
    year: "2023",
    title: "500+ Success Stories",
    desc: "Over 500 students achieved top marks, with 92% improvement in average scores.",
  },
  {
    year: "2024",
    title: "Expanding Reach",
    desc: "Expanding to 3 new cities, bringing quality education to thousands more students.",
  },
];

const stats = [
  { icon: Users, value: "500+", label: "Students", color: "cyan" },
  { icon: Award, value: "95%", label: "Success Rate", color: "violet" },
  { icon: Star, value: "50+", label: "Expert Educators", color: "cyan" },
];

const subjects8 = [
  "Mathematics",
  "Science",
  "English Language",
  "Social Studies",
  "Hindi",
];
const subjects10 = [
  "Mathematics",
  "Physics & Chemistry",
  "Biology",
  "English",
  "History & Civics",
];

export default function Landing() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const heroWords = ["LAIA"];
  const subLetters = "FOUNDATION"
    .split("")
    .map((char, pos) => ({ char, key: `fl-${pos}`, delay: 0.4 + pos * 0.05 }));

  useEffect(() => {
    if (!timelineRef.current) return;
    const nodes = timelineRef.current.querySelectorAll(".timeline-node");
    nodes.forEach((node, i) => {
      gsap.fromTo(
        node,
        { opacity: 0, x: i % 2 === 0 ? -50 : 50 },
        {
          opacity: 1,
          x: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: node,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        },
      );
    });
    return () => {
      for (const t of ScrollTrigger.getAll()) {
        t.kill();
      }
    };
  }, []);

  const cardTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const tiltX = -(y / rect.height) * 12;
    const tiltY = (x / rect.width) * 12;
    el.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
  };

  const cardReset = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform =
      "perspective(1000px) rotateX(0) rotateY(0) translateY(0)";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-md border-b border-white/5">
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/assets/generated/laia-logo-transparent.dim_200x80.png"
            alt="LAIA Foundation"
            className="h-8 w-auto"
          />
          <span className="font-display font-bold text-lg gradient-text hidden sm:block">
            LAIA Foundation
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link
              to="/login"
              data-ocid="nav.login_button"
              className="text-muted-foreground hover:text-foreground"
            >
              Log In
            </Link>
          </Button>
          <Button
            size="sm"
            className="btn-glow bg-primary text-primary-foreground"
            asChild
          >
            <Link to="/register" data-ocid="nav.register_button">
              Get Started
            </Link>
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Radial bg gradient */}
        <div
          className="absolute inset-0 bg-gradient-radial from-violet-dim via-background to-background"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, oklch(0.55 0.25 290 / 0.08) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute inset-0 bg-gradient-radial"
          style={{
            background:
              "radial-gradient(ellipse 50% 40% at 50% 50%, oklch(0.78 0.2 195 / 0.05) 0%, transparent 60%)",
          }}
        />

        {/* Three.js Canvas */}
        <div className="absolute inset-0">
          <ParticleCanvas className="w-full h-full" showOrb />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 mb-8 animate-pulse-glow"
          >
            <Zap className="w-3 h-3 text-primary" />
            <span className="text-primary text-sm font-body font-medium">
              Empowering Education Since 2020
            </span>
          </motion.div>

          <div className="overflow-hidden mb-2">
            <motion.h1
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 0.8,
                delay: 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-display font-extrabold text-8xl md:text-[10rem] leading-none tracking-tight gradient-text glow-text-cyan"
            >
              {heroWords.join("")}
            </motion.h1>
          </div>

          <div className="overflow-hidden mb-6">
            <div className="flex justify-center gap-1 md:gap-2">
              {subLetters.map(({ char, key, delay }) => (
                <motion.span
                  key={key}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="font-display font-light text-3xl md:text-5xl tracking-[0.3em] text-foreground/80"
                >
                  {char}
                </motion.span>
              ))}
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9 }}
            className="text-muted-foreground font-body text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Transforming young minds through personalized learning for{" "}
            <span className="text-primary">8th</span> &amp;{" "}
            <span className="text-secondary">10th Standard</span> students
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.1 }}
            className="flex items-center justify-center gap-4 flex-wrap"
          >
            <Button
              size="lg"
              className="btn-glow bg-primary text-primary-foreground px-8 py-6 text-base font-semibold"
              asChild
            >
              <Link to="/register" data-ocid="hero.primary_button">
                Start Learning
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 bg-transparent text-foreground hover:bg-white/5 hover:border-primary/50 px-8 py-6 text-base btn-glow"
              asChild
            >
              <a href="#about" data-ocid="hero.secondary_button">
                Learn More
              </a>
            </Button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-muted-foreground text-xs font-body tracking-widest uppercase">
            Scroll
          </span>
          <ChevronDown className="w-5 h-5 text-muted-foreground animate-bounce-arrow" />
        </motion.div>
      </section>

      {/* About */}
      <section id="about" className="py-24 px-4 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-20"
        >
          <span className="text-primary font-body text-sm uppercase tracking-widest font-medium">
            Our Story
          </span>
          <h2 className="font-display font-bold text-4xl md:text-5xl mt-3 mb-4">
            About LAIA Foundation
          </h2>
          <p className="text-muted-foreground font-body max-w-2xl mx-auto">
            A nonprofit committed to bridging educational gaps and empowering
            students from all backgrounds to reach their full academic
            potential.
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {stats.map(({ icon: Icon, value, label, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className="glass-card glass-card-hover rounded-2xl p-8 text-center animate-float"
              style={{ animationDelay: `${i * 0.8}s` }}
            >
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${color === "cyan" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"}`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div
                className={`font-display font-bold text-5xl mb-2 ${color === "cyan" ? "text-primary glow-text-cyan" : "glow-text-violet"} ${color === "violet" ? "gradient-text" : ""}`}
              >
                {value}
              </div>
              <div className="text-muted-foreground font-body">{label}</div>
            </motion.div>
          ))}
        </div>

        {/* Timeline */}
        <div ref={timelineRef} className="relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-secondary/50 to-transparent -translate-x-1/2" />
          {milestones.map((m, i) => (
            <div
              key={m.year}
              className={`timeline-node relative flex items-center gap-8 mb-12 ${
                i % 2 === 0 ? "flex-row" : "flex-row-reverse"
              }`}
            >
              <div
                className={`flex-1 ${i % 2 === 0 ? "text-right" : "text-left"}`}
              >
                <div className="glass-card rounded-xl p-6 inline-block max-w-sm">
                  <div className="text-primary font-display font-bold text-2xl mb-1">
                    {m.year}
                  </div>
                  <div className="font-display font-semibold text-lg mb-2">
                    {m.title}
                  </div>
                  <div className="text-muted-foreground font-body text-sm leading-relaxed">
                    {m.desc}
                  </div>
                </div>
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-2 border-background shadow-glow z-10" />
              <div className="flex-1" />
            </div>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section
        id="courses"
        className="py-24 px-4"
        style={{
          background:
            "radial-gradient(ellipse 100% 50% at 50% 50%, oklch(0.55 0.25 290 / 0.05) 0%, transparent 70%)",
        }}
      >
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-secondary font-body text-sm uppercase tracking-widest font-medium">
              Programs
            </span>
            <h2 className="font-display font-bold text-4xl md:text-5xl mt-3">
              Our Standards
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* 8th Standard */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="glass-card rounded-2xl p-8 border border-white/10 cursor-pointer transition-all duration-300"
              onMouseMove={cardTilt}
              onMouseLeave={cardReset}
              style={{
                transformStyle: "preserve-3d",
                transition: "transform 0.15s ease, box-shadow 0.3s ease",
              }}
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 animate-spin-slow">
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
              <div className="text-primary font-body text-sm uppercase tracking-widest mb-2">
                Grade
              </div>
              <h3 className="font-display font-bold text-4xl mb-4 gradient-text">
                8th Standard
              </h3>
              <p className="text-muted-foreground font-body text-sm mb-6">
                Build strong foundations across core subjects with our
                expert-guided curriculum.
              </p>
              <ul className="space-y-2 mb-8">
                {subjects8.map((s) => (
                  <li
                    key={s}
                    className="flex items-center gap-3 text-sm font-body"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full btn-glow bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground"
                asChild
              >
                <Link to="/register">Enroll Now</Link>
              </Button>
            </motion.div>

            {/* 10th Standard */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="glass-card rounded-2xl p-8 border border-white/10 cursor-pointer transition-all duration-300"
              onMouseMove={cardTilt}
              onMouseLeave={cardReset}
              style={{
                transformStyle: "preserve-3d",
                transition: "transform 0.15s ease, box-shadow 0.3s ease",
              }}
            >
              <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center mb-6 animate-float-slow">
                <GraduationCap className="w-8 h-8 text-secondary" />
              </div>
              <div className="text-secondary font-body text-sm uppercase tracking-widest mb-2">
                Grade
              </div>
              <h3
                className="font-display font-bold text-4xl mb-4"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.55 0.25 290), oklch(0.78 0.2 195))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                10th Standard
              </h3>
              <p className="text-muted-foreground font-body text-sm mb-6">
                Master board-level concepts and ace your examinations with
                focused preparation.
              </p>
              <ul className="space-y-2 mb-8">
                {subjects10.map((s) => (
                  <li
                    key={s}
                    className="flex items-center gap-3 text-sm font-body"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full btn-glow bg-secondary/10 border border-secondary/30 text-secondary hover:bg-secondary hover:text-secondary-foreground"
                asChild
              >
                <Link to="/register">Enroll Now</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img
                src="/assets/generated/laia-logo-transparent.dim_200x80.png"
                alt="LAIA"
                className="h-8 w-auto"
              />
              <div>
                <div className="font-display font-bold gradient-text">
                  LAIA Foundation
                </div>
                <div className="text-muted-foreground text-xs font-body">
                  Empowering Education Since 2020
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground font-body">
              <a
                href="#about"
                className="hover:text-foreground transition-colors"
              >
                About
              </a>
              <a
                href="#courses"
                className="hover:text-foreground transition-colors"
              >
                Courses
              </a>
              <Link
                to="/login"
                className="hover:text-foreground transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="hover:text-foreground transition-colors"
              >
                Register
              </Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/5 text-center text-muted-foreground text-sm font-body">
            © {new Date().getFullYear()}. Built with{" "}
            <span className="text-red-400">♥</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
