import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Send,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCallerProfile,
  useMessages,
  useSaveProfile,
  useSendMessage,
} from "../hooks/useQueries";

const tabs = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    ocid: "dashboard.overview_tab",
  },
  {
    id: "subjects",
    label: "Subjects",
    icon: BookOpen,
    ocid: "dashboard.subjects_tab",
  },
  {
    id: "chat",
    label: "Chat",
    ocid: "dashboard.chat_tab",
    icon: MessageSquare,
  },
  {
    id: "profile",
    label: "Profile",
    icon: User,
    ocid: "dashboard.profile_tab",
  },
];

const subjectColors: Record<string, string> = {
  Math: "text-primary",
  Science: "text-secondary",
  English: "text-emerald-400",
  "Social Studies": "text-amber-400",
};

function ScoreBar({
  label,
  score,
  color,
}: { label: string; score: number; color: string }) {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setDisplayed(score), 300);
    return () => clearTimeout(t);
  }, [score]);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className={`font-body font-medium ${color}`}>{label}</span>
        <span className="text-muted-foreground">{score}/100</span>
      </div>
      <Progress value={displayed} className="h-2 bg-muted" />
    </div>
  );
}

export default function Dashboard() {
  const { identity, clear } = useInternetIdentity();
  const { data: profile, isLoading } = useCallerProfile();
  const saveProfile = useSaveProfile();
  const { data: messages = [] } = useMessages();
  const sendMessage = useSendMessage();
  const [tab, setTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    standard: "8th",
  });
  const [formInit, setFormInit] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const myPrincipal = identity?.getPrincipal().toString() ?? "";

  useEffect(() => {
    if (profile && !formInit) {
      setEditForm({
        name: profile.name,
        email: profile.email,
        standard: profile.standard || "8th",
      });
      setFormInit(true);
    }
  }, [profile, formInit]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: chatEndRef is a stable ref
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const scores = profile
    ? {
        Math: Number(profile.scores.math),
        Science: Number(profile.scores.science),
        English: Number(profile.scores.english),
        "Social Studies": Number(profile.scores.socialStudies),
      }
    : { Math: 0, Science: 0, English: 0, "Social Studies": 0 };

  const avgScore = Math.round(
    Object.values(scores).reduce((a, b) => a + b, 0) / 4,
  );

  const radarData = Object.entries(scores).map(([subject, value]) => ({
    subject,
    value,
  }));

  const myMessages = messages.filter(
    (m) =>
      m.senderId.toString() === myPrincipal ||
      m.receiverId.toString() === myPrincipal,
  );

  const handleSend = async () => {
    if (!chatInput.trim() || !identity) return;
    // For demo: send to a fixed admin principal or just the first message in history
    const adminMsg = messages.find(
      (m) => m.senderId.toString() !== myPrincipal,
    );
    const receiverId = adminMsg?.senderId ?? identity.getPrincipal();
    try {
      await sendMessage.mutateAsync({ receiverId, text: chatInput.trim() });
      setChatInput("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  const handleSaveProfile = async () => {
    if (!profile) return;
    try {
      await saveProfile.mutateAsync({
        ...profile,
        name: editForm.name,
        email: editForm.email,
        standard: editForm.standard,
      });
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen || window.innerWidth >= 1024 ? 0 : -280 }}
        className="fixed lg:sticky top-0 left-0 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col z-40 lg:translate-x-0"
        style={{ minHeight: "100dvh" }}
      >
        <div className="p-6 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/assets/generated/laia-logo-transparent.dim_200x80.png"
              alt="LAIA"
              className="h-8 w-auto"
            />
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {tabs.map(({ id, label, icon: Icon, ocid }) => (
            <button
              type="button"
              key={id}
              onClick={() => {
                setTab(id);
                setSidebarOpen(false);
              }}
              data-ocid={ocid}
              className={`sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium ${
                tab === id ? "active" : "text-muted-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary/20 text-primary text-xs">
                {profile?.name?.charAt(0)?.toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-body font-medium text-sm truncate">
                {profile?.name ?? "Student"}
              </div>
              <div className="text-muted-foreground text-xs">
                {profile?.standard ?? ""} Standard
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
            onClick={() => {
              clear();
            }}
          >
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </div>
      </motion.aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        {/* Top bar mobile */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-border">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="text-muted-foreground"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold gradient-text">
            Dashboard
          </span>
          <div />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
            className="p-6 max-w-5xl"
          >
            {/* Overview */}
            {tab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display font-bold text-3xl mb-1">
                    Welcome back,{" "}
                    <span className="gradient-text">
                      {isLoading
                        ? "..."
                        : (profile?.name?.split(" ")[0] ?? "Student")}
                    </span>
                  </h1>
                  <p className="text-muted-foreground font-body">
                    Here's your learning progress overview.
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Standard", value: profile?.standard ?? "—" },
                    { label: "Subjects", value: "4" },
                    { label: "Avg Score", value: `${avgScore}%` },
                    { label: "Progress", value: `${Math.min(100, avgScore)}%` },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass-card rounded-xl p-4">
                      <div className="text-muted-foreground font-body text-xs mb-1">
                        {label}
                      </div>
                      <div className="font-display font-bold text-2xl gradient-text">
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="glass-card rounded-xl p-6 space-y-4">
                    <h3 className="font-display font-semibold text-lg">
                      Subject Scores
                    </h3>
                    {Object.entries(scores).map(([subject, score]) => (
                      <ScoreBar
                        key={subject}
                        label={subject}
                        score={score}
                        color={subjectColors[subject] ?? "text-foreground"}
                      />
                    ))}
                  </div>

                  <div className="glass-card rounded-xl p-6">
                    <h3 className="font-display font-semibold text-lg mb-4">
                      Performance Radar
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="oklch(0.22 0.05 265)" />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fill: "oklch(0.55 0.04 270)", fontSize: 11 }}
                        />
                        <Radar
                          name="Score"
                          dataKey="value"
                          stroke="oklch(0.78 0.2 195)"
                          fill="oklch(0.78 0.2 195)"
                          fillOpacity={0.2}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* Subjects */}
            {tab === "subjects" && (
              <div className="space-y-6">
                <h2 className="font-display font-bold text-3xl">Subjects</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {Object.entries(scores).map(([subject, score], i) => (
                    <motion.div
                      key={subject}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.08 }}
                      className="glass-card glass-card-hover rounded-xl p-6"
                    >
                      <div
                        className={`font-display font-bold text-xl mb-3 ${Object.values(subjectColors)[i]}`}
                      >
                        {subject}
                      </div>
                      <div className="text-4xl font-display font-bold mb-3">
                        {score}
                        <span className="text-muted-foreground text-lg">
                          /100
                        </span>
                      </div>
                      <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${score}%` }}
                          transition={{
                            duration: 1,
                            delay: 0.2 + i * 0.1,
                            ease: "easeOut",
                          }}
                          className="absolute inset-y-0 left-0 rounded-full"
                          style={{
                            background:
                              "linear-gradient(90deg, oklch(0.78 0.2 195), oklch(0.55 0.25 290))",
                          }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Chat */}
            {tab === "chat" && (
              <div className="space-y-4">
                <h2 className="font-display font-bold text-3xl">Chat</h2>
                <div
                  className="glass-card rounded-xl flex flex-col"
                  style={{ height: "calc(100vh - 220px)" }}
                >
                  <ScrollArea className="flex-1 p-4 scrollbar-thin">
                    {myMessages.length === 0 ? (
                      <div className="flex items-center justify-center h-40 text-muted-foreground font-body text-sm">
                        No messages yet. Start the conversation!
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {myMessages.map((msg, i) => {
                          const isSent =
                            msg.senderId.toString() === myPrincipal;
                          return (
                            <motion.div
                              key={`msg-${i}-${String(msg.timestamp)}`}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl font-body text-sm ${
                                  isSent
                                    ? "bg-primary/20 border border-primary/30 text-foreground rounded-br-sm"
                                    : "glass-card border border-white/10 text-foreground rounded-bl-sm"
                                }`}
                              >
                                {msg.text}
                              </div>
                            </motion.div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </ScrollArea>

                  <div className="p-4 border-t border-border flex gap-3">
                    <Input
                      placeholder="Type a message..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                      className="flex-1 bg-muted/50 border-border"
                      data-ocid="chat.message_input"
                    />
                    <Button
                      onClick={handleSend}
                      disabled={sendMessage.isPending || !chatInput.trim()}
                      className="btn-glow bg-primary text-primary-foreground"
                      data-ocid="chat.send_button"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Profile */}
            {tab === "profile" && (
              <div className="space-y-6 max-w-lg">
                <h2 className="font-display font-bold text-3xl">Profile</h2>
                <div className="glass-card rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-4 mb-2">
                    <Avatar className="w-16 h-16">
                      <AvatarFallback className="bg-primary/20 text-primary text-xl font-display">
                        {editForm.name.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-display font-bold text-xl">
                        {editForm.name || "Your Name"}
                      </div>
                      <div className="text-muted-foreground font-body text-sm">
                        {profile?.standard ?? ""} Standard Student
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-muted-foreground">
                        Full Name
                      </Label>
                      <Input
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, name: e.target.value }))
                        }
                        className="mt-1 bg-muted/50 border-border"
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">
                        Email
                      </Label>
                      <Input
                        value={editForm.email}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, email: e.target.value }))
                        }
                        className="mt-1 bg-muted/50 border-border"
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">
                        Standard
                      </Label>
                      <Input
                        value={editForm.standard}
                        readOnly
                        className="mt-1 bg-muted/30 border-border text-muted-foreground"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleSaveProfile}
                    disabled={saveProfile.isPending}
                    className="btn-glow bg-primary text-primary-foreground w-full"
                  >
                    {saveProfile.isPending ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Saving...
                      </div>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
