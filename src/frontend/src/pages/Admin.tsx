import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Edit3,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  UserRole,
  useAllStudents,
  useMessages,
  useSendMessage,
} from "../hooks/useQueries";

const tabs = [
  {
    id: "students",
    label: "Students",
    icon: Users,
    ocid: "admin.students_tab",
  },
  { id: "chat", label: "Chat", icon: MessageSquare, ocid: "admin.chat_tab" },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    ocid: "admin.analytics_tab",
  },
];

export default function Admin() {
  const { identity, clear } = useInternetIdentity();
  const { actor } = useActor();
  const { data: students = [], isLoading } = useAllStudents();
  const { data: messages = [] } = useMessages();
  const sendMessage = useSendMessage();
  const [tab, setTab] = useState("students");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [selectedSender, setSelectedSender] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const myPrincipal = identity?.getPrincipal().toString() ?? "";

  const [newStudent, setNewStudent] = useState<{
    principalId: string;
    name: string;
    email: string;
    standard: string;
  }>({
    principalId: "",
    name: "",
    email: "",
    standard: "8th",
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: chatEndRef is a stable ref
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedSender]);

  // Unique senders in messages (excluding self)
  const senders = Array.from(
    new Set(
      messages
        .map((m) => m.senderId.toString())
        .filter((s) => s !== myPrincipal),
    ),
  );

  const threadMessages = selectedSender
    ? messages.filter(
        (m) =>
          (m.senderId.toString() === selectedSender &&
            m.receiverId.toString() === myPrincipal) ||
          (m.senderId.toString() === myPrincipal &&
            m.receiverId.toString() === selectedSender),
      )
    : [];

  const handleSend = async () => {
    if (!chatInput.trim() || !selectedSender || !identity) return;
    // Reconstruct principal from string - use raw principal from message
    const targetMsg = messages.find(
      (m) =>
        m.senderId.toString() === selectedSender ||
        m.receiverId.toString() === selectedSender,
    );
    const receiverId = targetMsg
      ? targetMsg.senderId.toString() === selectedSender
        ? targetMsg.senderId
        : targetMsg.receiverId
      : null;
    if (!receiverId) {
      toast.error("Cannot resolve recipient");
      return;
    }
    try {
      await sendMessage.mutateAsync({ receiverId, text: chatInput.trim() });
      setChatInput("");
    } catch {
      toast.error("Failed to send");
    }
  };

  const handleAddStudent = async () => {
    if (!actor || !newStudent.principalId || !newStudent.name) return;
    try {
      // Parse principal from text - this uses the ICP principal library
      const { Principal } = await import("@icp-sdk/core/principal");
      const pid = Principal.fromText(newStudent.principalId);
      const profile: UserProfile = {
        name: newStudent.name,
        email: newStudent.email,
        role: UserRole.user,
        standard: newStudent.standard,
        scores: { math: 0n, science: 0n, english: 0n, socialStudies: 0n },
      };
      await actor.addOrUpdateStudentProfile(pid, profile);
      toast.success("Student added!");
      setAddOpen(false);
      setNewStudent({ principalId: "", name: "", email: "", standard: "8th" });
    } catch {
      toast.error("Failed to add student. Check the Principal ID.");
    }
  };

  // Analytics data
  const std8Students = students.filter((s) => s.standard === "8th");
  const std10Students = students.filter((s) => s.standard === "10th");
  const avgFor = (arr: UserProfile[]) => {
    if (!arr.length) return 0;
    const total = arr.reduce(
      (sum, s) =>
        sum +
        Number(s.scores.math) +
        Number(s.scores.science) +
        Number(s.scores.english) +
        Number(s.scores.socialStudies),
      0,
    );
    return Math.round(total / (arr.length * 4));
  };
  const chartData = [
    {
      standard: "8th",
      avgScore: avgFor(std8Students),
      students: std8Students.length,
    },
    {
      standard: "10th",
      avgScore: avgFor(std10Students),
      students: std10Students.length,
    },
  ];

  return (
    <div className="min-h-screen bg-background flex">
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

      <motion.aside
        initial={false}
        animate={{
          x:
            sidebarOpen ||
            (typeof window !== "undefined" && window.innerWidth >= 1024)
              ? 0
              : -280,
        }}
        className="fixed lg:sticky top-0 left-0 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col z-40"
        style={{ minHeight: "100dvh" }}
      >
        <div className="p-6 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/assets/generated/laia-logo-transparent.dim_200x80.png"
              alt="LAIA"
              className="h-8 w-auto"
            />
            <span className="font-display font-bold text-sm gradient-text">
              Admin
            </span>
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
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            onClick={clear}
          >
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </div>
      </motion.aside>

      <div className="flex-1 min-w-0">
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-border">
          <button type="button" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold gradient-text">
            Admin Panel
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
            className="p-6"
          >
            {/* Students */}
            {tab === "students" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-3xl">Students</h2>
                  <Button
                    onClick={() => setAddOpen(true)}
                    className="btn-glow bg-primary text-primary-foreground"
                    data-ocid="admin.add_student_button"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add Student
                  </Button>
                </div>

                <div className="glass-card rounded-xl overflow-hidden">
                  {isLoading ? (
                    <div className="flex items-center justify-center h-40">
                      <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    </div>
                  ) : students.length === 0 ? (
                    <div
                      className="text-center py-16 text-muted-foreground font-body"
                      data-ocid="student.empty_state"
                    >
                      No students enrolled yet.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border hover:bg-transparent">
                          <TableHead className="text-muted-foreground">
                            Name
                          </TableHead>
                          <TableHead className="text-muted-foreground">
                            Email
                          </TableHead>
                          <TableHead className="text-muted-foreground">
                            Standard
                          </TableHead>
                          <TableHead className="text-muted-foreground">
                            Avg Score
                          </TableHead>
                          <TableHead className="text-muted-foreground">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {students.map((student, idx) => {
                          const avg = Math.round(
                            (Number(student.scores.math) +
                              Number(student.scores.science) +
                              Number(student.scores.english) +
                              Number(student.scores.socialStudies)) /
                              4,
                          );
                          return (
                            <TableRow
                              key={student.email || `student-${idx}`}
                              className="border-border hover:bg-muted/20"
                            >
                              <TableCell className="font-medium">
                                {student.name}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {student.email}
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-body ${
                                    student.standard === "10th"
                                      ? "bg-secondary/20 text-secondary"
                                      : "bg-primary/20 text-primary"
                                  }`}
                                >
                                  {student.standard}
                                </span>
                              </TableCell>
                              <TableCell>
                                <span className="font-display font-bold">
                                  {avg}
                                </span>
                                <span className="text-muted-foreground text-xs">
                                  /100
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-primary hover:text-primary hover:bg-primary/10 h-7 w-7 p-0"
                                    data-ocid={`student.edit_button.${idx + 1}`}
                                    title="Edit student"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:text-destructive hover:bg-destructive/10 h-7 w-7 p-0"
                                    data-ocid={`student.delete_button.${idx + 1}`}
                                    title="Delete student"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </div>
            )}

            {/* Chat */}
            {tab === "chat" && (
              <div className="space-y-4">
                <h2 className="font-display font-bold text-3xl">Messages</h2>
                <div
                  className="glass-card rounded-xl flex"
                  style={{ height: "calc(100vh - 200px)" }}
                >
                  {/* Sender list */}
                  <div className="w-56 border-r border-border p-3 space-y-1 flex-shrink-0">
                    <div className="text-xs text-muted-foreground font-body uppercase tracking-wider px-2 mb-3">
                      Conversations
                    </div>
                    {senders.length === 0 ? (
                      <div className="text-xs text-muted-foreground px-2 py-4">
                        No messages yet
                      </div>
                    ) : (
                      senders.map((s) => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => setSelectedSender(s)}
                          className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm font-body transition-all ${
                            selectedSender === s
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:bg-muted/30"
                          }`}
                        >
                          <Avatar className="w-6 h-6 flex-shrink-0">
                            <AvatarFallback className="text-xs bg-muted">
                              U
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate">{s.slice(0, 10)}...</span>
                        </button>
                      ))
                    )}
                  </div>

                  {/* Chat window */}
                  <div className="flex-1 flex flex-col min-w-0">
                    {!selectedSender ? (
                      <div className="flex-1 flex items-center justify-center text-muted-foreground font-body text-sm">
                        Select a conversation
                      </div>
                    ) : (
                      <>
                        <ScrollArea className="flex-1 p-4 scrollbar-thin">
                          <div className="space-y-3">
                            {threadMessages.map((msg) => {
                              const isSent =
                                msg.senderId.toString() === myPrincipal;
                              return (
                                <div
                                  key={`${String(msg.timestamp)}-${msg.senderId.toString()}`}
                                  className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                                >
                                  <div
                                    className={`max-w-xs px-4 py-2.5 rounded-2xl font-body text-sm ${
                                      isSent
                                        ? "bg-primary/20 border border-primary/30 rounded-br-sm"
                                        : "glass-card border-white/10 rounded-bl-sm"
                                    }`}
                                  >
                                    {msg.text}
                                  </div>
                                </div>
                              );
                            })}
                            <div ref={chatEndRef} />
                          </div>
                        </ScrollArea>
                        <div className="p-4 border-t border-border flex gap-3">
                          <Input
                            placeholder="Reply..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            className="flex-1 bg-muted/50 border-border"
                            data-ocid="chat.message_input"
                          />
                          <Button
                            onClick={handleSend}
                            disabled={sendMessage.isPending}
                            className="btn-glow bg-primary text-primary-foreground"
                            data-ocid="chat.send_button"
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Analytics */}
            {tab === "analytics" && (
              <div className="space-y-6">
                <h2 className="font-display font-bold text-3xl">Analytics</h2>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { label: "Total Students", value: students.length },
                    { label: "8th Standard", value: std8Students.length },
                    { label: "10th Standard", value: std10Students.length },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass-card rounded-xl p-5">
                      <div className="text-muted-foreground font-body text-sm mb-1">
                        {label}
                      </div>
                      <div className="font-display font-bold text-3xl gradient-text">
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="glass-card rounded-xl p-6">
                  <h3 className="font-display font-semibold text-lg mb-6">
                    Average Score by Standard
                  </h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={chartData} barSize={40}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="oklch(0.22 0.05 265)"
                      />
                      <XAxis
                        dataKey="standard"
                        tick={{ fill: "oklch(0.55 0.04 270)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "oklch(0.55 0.04 270)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        domain={[0, 100]}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "oklch(0.11 0.03 265)",
                          border: "1px solid oklch(0.22 0.05 265)",
                          borderRadius: 12,
                          color: "oklch(0.94 0.015 270)",
                        }}
                        cursor={{ fill: "oklch(0.78 0.2 195 / 0.05)" }}
                      />
                      <Bar
                        dataKey="avgScore"
                        fill="url(#barGrad)"
                        radius={[6, 6, 0, 0]}
                      />
                      <defs>
                        <linearGradient
                          id="barGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="oklch(0.78 0.2 195)" />
                          <stop
                            offset="100%"
                            stopColor="oklch(0.55 0.25 290)"
                          />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Add Student Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-xl">
              Add Student
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-sm text-muted-foreground">
                Principal ID
              </Label>
              <Input
                placeholder="aaaaa-bbbbb-ccccc-..."
                value={newStudent.principalId}
                onChange={(e) =>
                  setNewStudent((f) => ({ ...f, principalId: e.target.value }))
                }
                className="mt-1 bg-muted/50 border-border font-mono text-xs"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Full Name</Label>
              <Input
                placeholder="Student name"
                value={newStudent.name}
                onChange={(e) =>
                  setNewStudent((f) => ({ ...f, name: e.target.value }))
                }
                className="mt-1 bg-muted/50 border-border"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Email</Label>
              <Input
                placeholder="student@email.com"
                value={newStudent.email}
                onChange={(e) =>
                  setNewStudent((f) => ({ ...f, email: e.target.value }))
                }
                className="mt-1 bg-muted/50 border-border"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Standard</Label>
              <Select
                value={newStudent.standard}
                onValueChange={(v) =>
                  setNewStudent((f) => ({ ...f, standard: v }))
                }
              >
                <SelectTrigger className="mt-1 bg-muted/50 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="8th">8th Standard</SelectItem>
                  <SelectItem value="10th">10th Standard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setAddOpen(false)}
              data-ocid="admin.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddStudent}
              className="btn-glow bg-primary text-primary-foreground"
              data-ocid="admin.confirm_button"
            >
              Add Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
