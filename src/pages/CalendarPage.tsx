// import { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import {

//   Calendar, Clock, Link2, Loader2, Sparkles,
//   CheckCircle, X, RefreshCw, CalendarDays,
//   ChevronLeft, ChevronRight
// } from "lucide-react";
// import { DashboardLayout } from "@/components/layouts/DashboardLayout";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { useToast } from "@/hooks/use-toast";
// import { supabase } from "@/integrations/supabase/client";
// import { useAuth } from "@/hooks/useAuth";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";

// interface CalendarAccount {
//   id: string;
//   provider: string;
//   email: string;
// }

// interface CalendarEvent {
//   id: string;
//   summary: string;
//   description?: string;
//   location?: string;
//   attendees?: { email: string }[];
//   start: { dateTime: string };
//   end: { dateTime: string };
//   htmlLink: string;
// }

// interface CalendarApproval {
//   id: string;
//   title: string;
//   description: string;
//   status: string;
//   created_at: string;
// }

// const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// const CalendarPage = () => {
//   const { user, session } = useAuth();
//   const { toast } = useToast();
//   const [account, setAccount] = useState<CalendarAccount | null>(null);
//   const [events, setEvents] = useState<CalendarEvent[]>([]);
//   const [approvals, setApprovals] = useState<CalendarApproval[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isConnecting, setIsConnecting] = useState(false);
//   const [isFetchingEvents, setIsFetchingEvents] = useState(false);
//   const [showConnectDialog, setShowConnectDialog] = useState(false);
//   const [selectedApproval, setSelectedApproval] = useState<CalendarApproval | null>(null);
//   const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
//   const [isApproving, setIsApproving] = useState(false);
//   const [showSuggestDialog, setShowSuggestDialog] = useState(false);
//   const [isSuggesting, setIsSuggesting] = useState(false);
//   const [showCustomTime, setShowCustomTime] = useState(false);
//   const [customTime, setCustomTime] = useState("");
//   const [weekOffset, setWeekOffset] = useState(0);
//  const [meetingForm, setMeetingForm] = useState({
//   title: "", attendee: "", notes: "", duration: "30",
//   type: "meeting" as "meeting" | "task" | "deadline" | "reminder",
//   dueDate: "",
// });

//   useEffect(() => {
//     if (user) loadData();
//   }, [user]);

//   const loadData = async () => {
//     setIsLoading(true);
//     try {
//       const { data: accountData } = await (supabase as any)
//         .from("calendar_accounts")
//         .select("*")
//         .eq("user_id", user!.id)
//         .single();
//       setAccount(accountData || null);

//       const { data: approvalsData } = await supabase
//         .from("approvals")
//         .select("*")
//         .eq("user_id", user!.id)
//         .eq("item_type", "calendar_event")
//         .order("created_at", { ascending: false });
//       setApprovals(approvalsData || []);
//     } catch (err) {
//       console.error("Error loading data:", err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // =================== Week View Helpers ===================
//   const getWeekDays = () => {
//     const now = new Date();
//     const startOfWeek = new Date(now);
//     startOfWeek.setDate(now.getDate() - now.getDay() + 1 + weekOffset * 7);
//     return Array.from({ length: 7 }, (_, i) => {
//       const day = new Date(startOfWeek);
//       day.setDate(startOfWeek.getDate() + i);
//       return day;
//     });
//   };

//   const weekDays = getWeekDays();

//   const getEventsForDay = (date: Date) => {
//     return events.filter(event => {
//       const eventDate = new Date(event.start.dateTime);
//       return (
//         eventDate.getDate() === date.getDate() &&
//         eventDate.getMonth() === date.getMonth() &&
//         eventDate.getFullYear() === date.getFullYear()
//       );
//     });
//   };

//   const formatTime = (iso: string) =>
//     new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

//   // =================== Stats ===================
//   const todayEvents = events.filter(e => {
//     const d = new Date(e.start.dateTime);
//     return d.toDateString() === new Date().toDateString();
//   });

//   const weekEvents = events.filter(e => {
//     const d = new Date(e.start.dateTime);
//     return d >= weekDays[0] && d <= weekDays[6];
//   });

//   const pendingCount = approvals.filter(a => a.status === "pending").length;

//   // =================== Actions ===================
//   const connectCalendar = async () => {
//     if (!session) return;
//     setIsConnecting(true);
//     try {
//       const redirectUri = `${window.location.origin}/oauth/callback`;
//       localStorage.setItem("oauth_provider", "calendar");
//       const response = await fetch(
//         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/calendar-oauth`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
//           body: JSON.stringify({ action: "get-auth-url", redirectUri }),
//         }
//       );
//       const data = await response.json();
//       if (!response.ok) throw new Error(data.error || "Failed to get auth URL");
//       window.location.href = data.authUrl;
//     } catch (err) {
//       toast({ title: "Connection Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
//       setIsConnecting(false);
//     }
//   };

//   const fetchEvents = async () => {
//     if (!session) return;
//     setIsFetchingEvents(true);
//     try {
//       const response = await fetch(
//         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fetch-calendar-events`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
//           body: JSON.stringify({}),
//         }
//       );
//       const data = await response.json();
//       if (!response.ok) throw new Error(data.error || "Failed to fetch events");
//       setEvents(data.events || []);
//       toast({ title: "Events Loaded", description: `Found ${data.events.length} upcoming events` });
//     } catch (err) {
//       toast({ title: "Fetch Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
//     } finally {
//       setIsFetchingEvents(false);
//     }
//   };

//   const suggestMeeting = async () => {
//     if (!session) return;
//     setIsSuggesting(true);
//     try {
//       const response = await fetch(
//         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-calendar-event`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
//           body: JSON.stringify({
//             emailContext: {
//               sender: meetingForm.attendee,
//               subject: meetingForm.title,
//               snippet: meetingForm.notes || `${meetingForm.duration} minute meeting`,
//             },
//           }),
//         }
//       );
//       const data = await response.json();
//       if (!response.ok) throw new Error(data.error || "Failed to suggest meeting");
//       toast({ title: "Meeting Suggested! 🎉", description: "Check the suggestions below to approve" });
//       setShowSuggestDialog(false);
// setMeetingForm({ title: "", attendee: "", notes: "", duration: "30", type: "meeting", dueDate: "" });
//       loadData();
//     } catch (err) {
//       toast({ title: "Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
//     } finally {
//       setIsSuggesting(false);
//     }
//   };
// const createTask = async () => {
//   if (!session) return;
//   setIsSuggesting(true);
//   try {
//     const { error } = await (supabase as any)
//       .from("tasks")
//       .insert({
//         user_id: user!.id,
//         title: meetingForm.title,
//         description: meetingForm.notes,
//         type: meetingForm.type,
//         due_date: meetingForm.dueDate ? new Date(meetingForm.dueDate).toISOString() : null,
//         status: "pending",
//       });

//     if (error) throw error;

//     // لو عنده due date، ضيفه على Google Calendar كمان
//     if (meetingForm.dueDate && account) {
//       const response = await fetch(
//         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-calendar-event`,
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${session.access_token}`,
//           },
//           body: JSON.stringify({
//             emailContext: {
//               sender: user!.email,
//               subject: `${meetingForm.type === "deadline" ? "⏰ Deadline:" : meetingForm.type === "reminder" ? "🔔 Reminder:" : "✅ Task:"} ${meetingForm.title}`,
//               snippet: meetingForm.notes || `${meetingForm.type} due on ${meetingForm.dueDate}`,
//             },
//           }),
//         }
//       );
//       if (!response.ok) console.error("Failed to add to calendar");
//     }

//     toast({
//       title: `${meetingForm.type === "task" ? "Task" : meetingForm.type === "deadline" ? "Deadline" : "Reminder"} Added! ✅`,
//       description: "Check your calendar and tasks",
//     });

//     setShowSuggestDialog(false);
//     setMeetingForm({ title: "", attendee: "", notes: "", duration: "30", type: "meeting", dueDate: "" });
//     loadData();
//   } catch (err) {
//     toast({
//       title: "Failed",
//       description: err instanceof Error ? err.message : "Unknown error",
//       variant: "destructive",
//     });
//   } finally {
//     setIsSuggesting(false);
//   }
// };
//   const handleApprove = async (approval: CalendarApproval, selectedTime?: string) => {
//     if (!session) return;
//     setIsApproving(true);
//     try {
//       const eventData = JSON.parse(approval.description);
//       const response = await fetch(
//         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/approve-calendar-event`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
//           body: JSON.stringify({
//             approvalId: approval.id,
//             selectedTime: selectedTime || eventData.suggested_times?.[0],
//             action: "approve",
//           }),
//         }
//       );
//       const data = await response.json();
//       if (!response.ok) throw new Error(data.error || "Failed to approve");
//       setApprovals(prev => prev.map(a => a.id === approval.id ? { ...a, status: "approved" } : a));
//       toast({ title: "Event Created! 🎉", description: "Meeting has been added to your Google Calendar" });
//       setSelectedApproval(null);
//     } catch (err) {
//       toast({ title: "Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
//     } finally {
//       setIsApproving(false);
//     }
//   };

//   const handleReject = async (approval: CalendarApproval) => {
//     if (!session) return;
//     try {
//       const response = await fetch(
//         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/approve-calendar-event`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
//           body: JSON.stringify({ approvalId: approval.id, action: "reject" }),
//         }
//       );
//       if (!response.ok) throw new Error("Failed to reject");
//       setApprovals(prev => prev.map(a => a.id === approval.id ? { ...a, status: "rejected" } : a));
//       toast({ title: "Event Rejected", description: "Meeting suggestion dismissed" });
//       setSelectedApproval(null);
//     } catch (err) {
//       toast({ title: "Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
//     }
//   };

//   const disconnectCalendar = async () => {
//     if (!session || !account) return;
//     try {
//       const response = await fetch(
//         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/calendar-oauth`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
//           body: JSON.stringify({ action: "disconnect", accountId: account.id }),
//         }
//       );
//       if (!response.ok) throw new Error("Failed to disconnect");
//       setAccount(null);
//       setEvents([]);
//       toast({ title: "Disconnected", description: "Google Calendar disconnected" });
//     } catch (err) {
//       toast({ title: "Error", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
//     }
//   };

//   return (
//     <DashboardLayout>
// <div className="space-y-6 pb-6">

//         {/* Header */}
//         <div className="flex items-center justify-between">
//           <div>
//             <h1 className="font-display text-3xl font-bold text-[#004737]">Calendar</h1>
//             {account && (
//               <div className="flex items-center gap-2 mt-1">
//                 <Calendar className="h-3.5 w-3.5 text-[#004737]" />
//                 <span className="text-sm text-gray-600">{account.email}</span>
//                 <button onClick={disconnectCalendar} className="text-gray-400 hover:text-red-500 text-xs">×</button>
//               </div>
//             )}
//           </div>
//           <div className="flex gap-2">
//             {!account ? (
//               <Button size="sm" onClick={() => setShowConnectDialog(true)}
//                 className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold">
//                 <Link2 className="h-4 w-4 mr-1" /> Connect Calendar
//               </Button>
//             ) : (
//               <>
//               <Button size="sm" onClick={() => setShowSuggestDialog(true)}
//   className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold">
//   <Sparkles className="h-4 w-4 mr-1" /> Add Item
// </Button>
//                 <Button size="sm" onClick={fetchEvents} disabled={isFetchingEvents}
//                   className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
//                   {isFetchingEvents ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
//                   Sync
//                 </Button>
//               </>
//             )}
//           </div>
//         </div>

//         {/* Stats */}
//         {account && (
//           <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
//            {[
//   { label: "Today", value: todayEvents.length, sub: "events",bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60"  },
//   { label: "This Week", value: weekEvents.length, sub: "events", bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60" },
//   { label: "Pending", value: pendingCount, sub: "suggestions",bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60" },
//   { label: "Total", value: events.length, sub: "upcoming",bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60" },
// ].map((stat, i) => (
//   <motion.div
//     key={i}
//     initial={{ opacity: 0, y: 20, scale: 0.9 }}
//     animate={{ opacity: 1, y: 0, scale: 1 }}
//     transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
//     whileHover={{ scale: 1.05, y: -4 }}
//     whileTap={{ scale: 0.97 }}
//     className={`${stat.bg} rounded-2xl border-2 border-[#5FFFC1]/30 p-4 cursor-default relative overflow-hidden`}
//   >
//     {/* Background glow */}
//     <motion.div
//       animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
//       transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
//       className="absolute -top-4 -right-4 w-16 h-16 bg-[#5FFFC1]/20 rounded-full blur-xl"
//     />
    
//     <div className="relative z-10">
//       {/* <div className="text-2xl mb-1">{stat.icon}</div> */}
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ delay: i * 0.1 + 0.3 }}
//         className={`text-3xl font-bold ${stat.text}`}
//       >
//         {stat.value}
//       </motion.div>
//       <div className={`text-xs mt-1 font-medium ${stat.sub_color}`}>
//         {stat.label} {stat.sub}
//       </div>
//     </div>
//   </motion.div>
// ))}
//           </div>
//         )}

//         {/* Week View */}
//         {account && (
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="bg-white/80 rounded-2xl border-2 border-gray-200 overflow-hidden"
//           >
//             {/* Week Navigation */}
//             <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50/50">
//               <Button variant="ghost" size="icon" onClick={() => setWeekOffset(p => p - 1)} className="rounded-xl">
//                 <ChevronLeft className="h-4 w-4" />
//               </Button>
//               <div className="text-center">
//                 <p className="font-semibold text-[#004737] text-sm">
//                   {weekDays[0].toLocaleDateString("en-US", { month: "short", day: "numeric" })} –{" "}
//                   {weekDays[6].toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
//                 </p>
//                 {weekOffset !== 0 && (
//                   <button onClick={() => setWeekOffset(0)} className="text-xs text-[#004737] hover:underline">
//                     Back to this week
//                   </button>
//                 )}
//               </div>
//               <Button variant="ghost" size="icon" onClick={() => setWeekOffset(p => p + 1)} className="rounded-xl">
//                 <ChevronRight className="h-4 w-4" />
//               </Button>
//             </div>

//             {/* Week Grid */}
//             <div className="grid grid-cols-7 divide-x divide-gray-200">
//               {weekDays.map((day, i) => {
//                 const dayEvents = getEventsForDay(day);
//                 const isToday = day.toDateString() === new Date().toDateString();
//                 const isWeekend = i >= 5;

//                 return (
//                   <div key={i} className={`min-h-[140px] p-2 ${isToday ? "bg-[#5FFFC1]/5" : isWeekend ? "bg-gray-50/50" : ""}`}>
//                     <div className="text-center mb-2">
//                       <div className={`text-xs font-medium uppercase ${isToday ? "text-[#004737]" : "text-gray-400"}`}>
//                         {DAY_NAMES[i]}
//                       </div>
//                       <div className={`mt-1 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold mx-auto ${
//                         isToday ? "bg-[#5FFFC1] text-[#004737]" : "text-gray-700"
//                       }`}>
//                         {day.getDate()}
//                       </div>
//                     </div>
//                     <div className="space-y-1">
//                       {dayEvents.slice(0, 2).map(event => (
//                         <button
//                           key={event.id}
//                           onClick={() => setSelectedEvent(event)}
//                           className="w-full text-left p-1.5 rounded-lg bg-[#004737]/10 hover:bg-[#004737]/20 transition-colors"
//                         >
//                           <div className="text-[10px] font-semibold truncate text-[#004737]">
//                             {event.summary}
//                           </div>
//                           <div className="text-[9px] text-gray-500">
//                             {formatTime(event.start.dateTime)}
//                           </div>
//                         </button>
//                       ))}
//                       {dayEvents.length > 2 && (
//                         <div className="text-[9px] text-[#004737] font-medium text-center">
//                           +{dayEvents.length - 2} more
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </motion.div>
//         )}

//         {/* Approvals Section */}
//         <div>
//           <h2 className="font-semibold text-[#004737] mb-3 flex items-center gap-2">
//             <Sparkles className="h-4 w-4" />
//             AI Suggestions
//             {pendingCount > 0 && (
//               <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full">
//                 {pendingCount} pending
//               </span>
//             )}
//           </h2>

//           {isLoading ? (
//             <div className="flex items-center justify-center py-8">
//               <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
//             </div>
//           ) : approvals.length === 0 ? (
//             <div className="text-center py-10 bg-white/80 rounded-2xl border-2 border-dashed border-gray-200">
//               <CalendarDays className="h-10 w-10 text-gray-300 mx-auto mb-3" />
//               <p className="text-gray-500 text-sm">No suggestions yet</p>
//               {account && (
//                 <Button size="sm" onClick={() => setShowSuggestDialog(true)}
//                   className="mt-3 bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
//                   <Sparkles className="h-4 w-4 mr-1" /> Suggest a Meeting
//                 </Button>
//               )}
//             </div>
//           ) : (
//             <div className="grid gap-3">
//               {approvals.map((approval, index) => {
//                 const eventData = JSON.parse(approval.description);
//                 return (
//                   <motion.div
//                     key={approval.id}
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: index * 0.05 }}
//                     onClick={() => setSelectedApproval(approval)}
//                     className={`bg-white/80 border-2 shadow-sm p-4 rounded-xl cursor-pointer transition-all hover:border-[#5FFFC1] ${
//                       selectedApproval?.id === approval.id ? "border-[#5FFFC1] ring-2 ring-[#5FFFC1]/20" : "border-gray-200"
//                     }`}
//                   >
//                     <div className="flex items-center gap-3">
//                       <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
//                         approval.status === "pending" ? "bg-yellow-100 text-yellow-600"
//                         : approval.status === "approved" ? "bg-[#5FFFC1]/30 text-[#004737]"
//                         : "bg-gray-100 text-gray-500"
//                       }`}>
//                         <CalendarDays className="h-4 w-4" />
//                       </div>
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-center justify-between">
//                           <h3 className="font-medium text-sm truncate text-[#004737]">{eventData.title}</h3>
//                           <span className={`px-2 py-0.5 rounded-full text-xs font-medium ml-2 ${
//                             approval.status === "pending" ? "bg-yellow-100 text-yellow-700"
//                             : approval.status === "approved" ? "bg-[#5FFFC1]/30 text-[#004737]"
//                             : "bg-gray-100 text-gray-600"
//                           }`}>
//                             {approval.status}
//                           </span>
//                         </div>
//                         <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
//                           <span className="flex items-center gap-1">
//                             <Clock className="h-3 w-3" />
//                             {eventData.duration_minutes} min
//                           </span>
//                           {eventData.approved_time && (
//                             <span className="flex items-center gap-1 text-[#004737]">
//                               <CheckCircle className="h-3 w-3" />
//                               {new Date(eventData.approved_time).toLocaleDateString()}
//                             </span>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </motion.div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       </div>

//       {/* =================== DIALOGS =================== */}

//       {/* Connect Dialog */}
//       <Dialog open={showConnectDialog} onOpenChange={setShowConnectDialog}>
//         <DialogContent className="bg-white border-gray-200">
//           <DialogHeader>
//             <DialogTitle className="text-[#004737]">Connect Google Calendar</DialogTitle>
//             <DialogDescription className="text-gray-700">
//               Let your AI twin manage your meetings and suggest time slots.
//             </DialogDescription>
//           </DialogHeader>
//           <div className="py-4">
//             <Button className="w-full justify-start h-14 bg-white/80 border-2 border-gray-300 text-[#004737] hover:border-[#5FFFC1] hover:bg-[#5FFFC1]/10"
//               onClick={connectCalendar} disabled={isConnecting}>
//               {isConnecting ? <Loader2 className="h-5 w-5 mr-3 animate-spin" /> : <Calendar className="h-5 w-5 mr-3 text-blue-500" />}
//               <div className="text-left">
//                 <div className="font-medium">Connect Google Calendar</div>
//                 <div className="text-xs text-gray-600">Allow twin to suggest and create meetings</div>
//               </div>
//             </Button>
//           </div>
//         </DialogContent>
//       </Dialog>

//       {/* Suggest Meeting Dialog */}
//       {/* <Dialog open={showSuggestDialog} onOpenChange={setShowSuggestDialog}>
//         <DialogContent className="bg-white border-gray-200">
//           <DialogHeader>
//             <DialogTitle className="text-[#004737]">Suggest a Meeting</DialogTitle>
//             <DialogDescription className="text-gray-700">
//               Tell your twin about the meeting and it will suggest the best times.
//             </DialogDescription>
//           </DialogHeader>
//           <div className="space-y-4 py-4">
//             <div>
//               <label className="text-sm font-medium text-[#004737] mb-1 block">Meeting Title</label>
//               <Input placeholder="e.g. Project Review" value={meetingForm.title}
//                 onChange={(e) => setMeetingForm(prev => ({ ...prev, title: e.target.value }))}
//                 className="border-gray-300 focus:border-[#5FFFC1]" />
//             </div>
//             <div>
//               <label className="text-sm font-medium text-[#004737] mb-1 block">Attendee</label>
//               <Input placeholder="e.g. john@example.com" value={meetingForm.attendee}
//                 onChange={(e) => setMeetingForm(prev => ({ ...prev, attendee: e.target.value }))}
//                 className="border-gray-300 focus:border-[#5FFFC1]" />
//             </div>
//             <div>
//               <label className="text-sm font-medium text-[#004737] mb-1 block">Duration</label>
//               <select value={meetingForm.duration}
//                 onChange={(e) => setMeetingForm(prev => ({ ...prev, duration: e.target.value }))}
//                 className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#5FFFC1] focus:outline-none">
//                 <option value="15">15 minutes</option>
//                 <option value="30">30 minutes</option>
//                 <option value="45">45 minutes</option>
//                 <option value="60">1 hour</option>
//                 <option value="90">1.5 hours</option>
//               </select>
//             </div>
//             <div>
//               <label className="text-sm font-medium text-[#004737] mb-1 block">Notes (optional)</label>
//               <Input placeholder="e.g. Discuss Q2 results" value={meetingForm.notes}
//                 onChange={(e) => setMeetingForm(prev => ({ ...prev, notes: e.target.value }))}
//                 className="border-gray-300 focus:border-[#5FFFC1]" />
//             </div>
//           </div>
//           <div className="flex gap-2 justify-end">
//             <Button variant="outline" onClick={() => setShowSuggestDialog(false)} className="border-gray-300">Cancel</Button>
//             <Button onClick={suggestMeeting} disabled={isSuggesting || !meetingForm.title || !meetingForm.attendee}
//               className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
//               {isSuggesting ? <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Suggesting...</> : <><Sparkles className="h-4 w-4 mr-1" />Suggest</>}
//             </Button>
//           </div>
//         </DialogContent>
//       </Dialog> */}

//       <Dialog open={showSuggestDialog} onOpenChange={setShowSuggestDialog}>
//   <DialogContent className="bg-white border-gray-200">
//     <DialogHeader>
//       <DialogTitle className="text-[#004737]">Add to Calendar</DialogTitle>
//       <DialogDescription className="text-gray-700">
//         Add a meeting, task, deadline, or reminder.
//       </DialogDescription>
//     </DialogHeader>
//     <div className="space-y-4 py-4">

//       {/* Type Selector */}
//       <div>
//         <label className="text-sm font-medium text-[#004737] mb-2 block">Type</label>
//         <div className="grid grid-cols-4 gap-2">
//           {[
//             { value: "meeting", label: "Meeting", icon: "📅" },
//             { value: "task", label: "Task", icon: "✅" },
//             { value: "deadline", label: "Deadline", icon: "⏰" },
//             { value: "reminder", label: "Reminder", icon: "🔔" },
//           ].map(type => (
//             <button
//               key={type.value}
//               onClick={() => setMeetingForm(prev => ({ ...prev, type: type.value as any }))}
//               className={`p-2 rounded-xl border-2 text-center transition-all ${
//                 meetingForm.type === type.value
//                   ? "border-[#5FFFC1] bg-[#5FFFC1]/10 text-[#004737]"
//                   : "border-gray-200 text-gray-500 hover:border-[#5FFFC1]/50"
//               }`}
//             >
//               <div className="text-lg">{type.icon}</div>
//               <div className="text-xs font-medium mt-1">{type.label}</div>
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Title */}
//       <div>
//         <label className="text-sm font-medium text-[#004737] mb-1 block">Title</label>
//         <Input
//           placeholder={
//             meetingForm.type === "meeting" ? "e.g. Project Review" :
//             meetingForm.type === "task" ? "e.g. Write report" :
//             meetingForm.type === "deadline" ? "e.g. Submit proposal" :
//             "e.g. Call back client"
//           }
//           value={meetingForm.title}
//           onChange={(e) => setMeetingForm(prev => ({ ...prev, title: e.target.value }))}
//           className="border-gray-300 focus:border-[#5FFFC1]"
//         />
//       </div>

//       {/* Attendee - Meeting only */}
//       {meetingForm.type === "meeting" && (
//         <div>
//           <label className="text-sm font-medium text-[#004737] mb-1 block">Attendee</label>
//           <Input
//             placeholder="e.g. john@example.com"
//             value={meetingForm.attendee}
//             onChange={(e) => setMeetingForm(prev => ({ ...prev, attendee: e.target.value }))}
//             className="border-gray-300 focus:border-[#5FFFC1]"
//           />
//         </div>
//       )}

//       {/* Duration - Meeting only */}
//       {meetingForm.type === "meeting" && (
//         <div>
//           <label className="text-sm font-medium text-[#004737] mb-1 block">Duration</label>
//           <select
//             value={meetingForm.duration}
//             onChange={(e) => setMeetingForm(prev => ({ ...prev, duration: e.target.value }))}
//             className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#5FFFC1] focus:outline-none"
//           >
//             <option value="15">15 minutes</option>
//             <option value="30">30 minutes</option>
//             <option value="45">45 minutes</option>
//             <option value="60">1 hour</option>
//             <option value="90">1.5 hours</option>
//           </select>
//         </div>
//       )}

//       {/* Due Date - Task, Deadline, Reminder */}
//       {meetingForm.type !== "meeting" && (
//         <div>
//           <label className="text-sm font-medium text-[#004737] mb-1 block">
//             {meetingForm.type === "deadline" ? "Deadline Date" :
//              meetingForm.type === "reminder" ? "Reminder Date" : "Due Date"
//              }
//           </label>
//           <input
//             type="datetime-local"
//             value={meetingForm.dueDate}
//             onChange={(e) => setMeetingForm(prev => ({ ...prev, dueDate: e.target.value }))}
//             min={new Date().toISOString().slice(0, 16)}
//             className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#5FFFC1] focus:outline-none"
//           />
//         </div>
//       )}

//       {/* Notes */}
//       <div>
//         <label className="text-sm font-medium text-[#004737] mb-1 block">Notes (optional)</label>
//         <Input
//           placeholder="e.g. Additional details..."
//           value={meetingForm.notes}
//           onChange={(e) => setMeetingForm(prev => ({ ...prev, notes: e.target.value }))}
//           className="border-gray-300 focus:border-[#5FFFC1]"
//         />
//       </div>
//     </div>

//     <div className="flex gap-2 justify-end">
//       <Button variant="outline" onClick={() => setShowSuggestDialog(false)} className="border-gray-300">
//         Cancel
//       </Button>
//       <Button
//         onClick={meetingForm.type === "meeting" ? suggestMeeting : createTask}
//         disabled={isSuggesting || !meetingForm.title || (meetingForm.type === "meeting" && !meetingForm.attendee)}
//         className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
//       >
//         {isSuggesting ? (
//           <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Adding...</>
//         ) : (
//           <><Sparkles className="h-4 w-4 mr-1" />
//             {meetingForm.type === "meeting" ? "Suggest" : "Add"}
//           </>
//         )}
//       </Button>
//     </div>
//   </DialogContent>
// </Dialog>

//       {/* Approval Detail Dialog */}
//       <Dialog open={!!selectedApproval} onOpenChange={() => { setSelectedApproval(null); setShowCustomTime(false); setCustomTime(""); }}>
//         <DialogContent className="bg-white border-gray-200 max-w-md">
//           {selectedApproval && (() => {
//             const eventData = JSON.parse(selectedApproval.description);
//             return (
//               <>
//                 <DialogHeader>
//                   <DialogTitle className="text-[#004737]">{eventData.title}</DialogTitle>
//                   <DialogDescription>{eventData.duration_minutes} min meeting</DialogDescription>
//                 </DialogHeader>
//                 <div className="space-y-4 py-2">
//                   <div className="bg-gray-50 p-3 rounded-xl">
//                     <p className="text-sm text-gray-700">{eventData.description}</p>
//                   </div>

//                   {/* Approved Time */}
//                   {selectedApproval.status === "approved" && eventData.approved_time && (
//                     <div className="bg-[#5FFFC1]/10 p-3 rounded-xl border border-[#5FFFC1]/30">
//                       <p className="text-xs font-medium text-[#004737] flex items-center gap-1 mb-1">
//                         <CheckCircle className="h-3 w-3" /> Approved Time
//                       </p>
//                       <p className="text-sm font-medium text-gray-800">
//                         📅 {new Date(eventData.approved_time).toLocaleString()}
//                       </p>
//                       {eventData.event_link && (
//                         <a href={eventData.event_link} target="_blank" rel="noopener noreferrer"
//                           className="text-xs text-blue-600 hover:underline mt-1 block">
//                           Open in Google Calendar ↗
//                         </a>
//                       )}
//                     </div>
//                   )}

//                   {/* Suggested Times */}
//                   {selectedApproval.status === "pending" && (
//                     <div>
//                       <p className="text-sm font-medium text-[#004737] mb-2 flex items-center gap-1">
//                         <Sparkles className="h-3.5 w-3.5" /> Suggested Times
//                       </p>
//                       <div className="space-y-2">
//                         {eventData.suggested_times?.map((time: string, i: number) => (
//                           <div key={i} className="flex items-center justify-between p-3 bg-[#5FFFC1]/5 rounded-xl border border-[#5FFFC1]/30">
//                             <span className="text-sm text-gray-800 flex items-center gap-2">
//                               <Clock className="h-3.5 w-3.5 text-[#004737]" />
//                               {new Date(time).toLocaleString()}
//                             </span>
//                             <Button size="sm" onClick={() => handleApprove(selectedApproval, time)}
//                               disabled={isApproving}
//                               className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
//                               {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle className="h-3.5 w-3.5 mr-1" />Pick</>}
//                             </Button>
//                           </div>
//                         ))}

//                         {/* Custom Time */}
//                         {!showCustomTime ? (
//                           <Button variant="outline" size="sm" onClick={() => setShowCustomTime(true)}
//                             className="w-full border-dashed border-2 border-[#5FFFC1]/50 text-[#004737] hover:bg-[#5FFFC1]/10">
//                             <Clock className="h-4 w-4 mr-2" /> Pick a Custom Time
//                           </Button>
//                         ) : (
//                           <div className="p-3 bg-gray-50 rounded-xl border border-[#5FFFC1]/30 space-y-2">
//                             <input type="datetime-local" value={customTime}
//                               onChange={(e) => setCustomTime(e.target.value)}
//                               min={new Date().toISOString().slice(0, 16)}
//                               className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#5FFFC1] focus:outline-none" />
//                             <div className="flex gap-2">
//                               <Button variant="outline" size="sm" onClick={() => { setShowCustomTime(false); setCustomTime(""); }}
//                                 className="border-gray-300">Cancel</Button>
//                               <Button size="sm" disabled={!customTime || isApproving}
//                                 onClick={() => { if (customTime) { handleApprove(selectedApproval, new Date(customTime).toISOString()); setShowCustomTime(false); setCustomTime(""); }}}
//                                 className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold flex-1">
//                                 {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle className="h-3.5 w-3.5 mr-1" />Confirm</>}
//                               </Button>
//                             </div>
//                           </div>
//                         )}
//                       </div>

//                       {/* Reject Button */}
//                       <div className="flex justify-between mt-4 pt-3 border-t border-gray-100">
//                         <Button variant="ghost" size="sm" onClick={() => handleReject(selectedApproval)}
//                           className="text-red-500 hover:bg-red-50">
//                           <X className="h-4 w-4 mr-1" /> Reject
//                         </Button>
//                         <Button size="sm" onClick={() => handleApprove(selectedApproval)} disabled={isApproving}
//                           className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
//                           {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle className="h-3.5 w-3.5 mr-1" />Approve First</>}
//                         </Button>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </>
//             );
//           })()}
//         </DialogContent>
//       </Dialog>

//       {/* Event Detail Dialog */}
//       <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
//         <DialogContent className="bg-white border-gray-200 max-w-md">
//           {selectedEvent && (
//             <>
//               <DialogHeader>
//                 <DialogTitle className="text-[#004737]">{selectedEvent.summary}</DialogTitle>
//                 <DialogDescription>
//                   {new Date(selectedEvent.start.dateTime).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
//                 </DialogDescription>
//               </DialogHeader>
//               <div className="space-y-3 py-2">
//                 <div className="flex items-center gap-2 text-sm text-gray-700">
//                   <Clock className="h-4 w-4 text-[#004737]" />
//                   {formatTime(selectedEvent.start.dateTime)} – {formatTime(selectedEvent.end.dateTime)}
//                 </div>
//                 {selectedEvent.location && (
//                   <div className="flex items-center gap-2 text-sm text-gray-700">
//                     📍 {selectedEvent.location}
//                   </div>
//                 )}
//                 {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
//                   <div className="flex items-center gap-2 text-sm text-gray-700">
//                     👥 {selectedEvent.attendees.length} attendees
//                   </div>
//                 )}
//                 {selectedEvent.description && (
//                   <div className="bg-gray-50 p-3 rounded-xl text-sm text-gray-700">
//                     {selectedEvent.description}
//                   </div>
//                 )}
//                 <a href={selectedEvent.htmlLink} target="_blank" rel="noopener noreferrer"
//                   className="text-xs text-blue-600 hover:underline block">
//                   Open in Google Calendar ↗
//                 </a>
//               </div>
//             </>
//           )}
//         </DialogContent>
//       </Dialog>

//     </DashboardLayout>
//   );
// };

// export default CalendarPage;



import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar, Clock, Link2, Loader2, Sparkles,
  CheckCircle, X, RefreshCw, CalendarDays,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CalendarAccount {
  id: string;
  provider: string;
  email: string;
}

interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  attendees?: { email: string }[];
  start: { dateTime: string };
  end: { dateTime: string };
  htmlLink: string;
}

interface CalendarApproval {
  id: string;
  title: string;
  description: string;
  status: string;
  created_at: string;
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const CalendarPage = () => {
  const { user, session } = useAuth();
  const { toast } = useToast();
  const [account, setAccount] = useState<CalendarAccount | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [approvals, setApprovals] = useState<CalendarApproval[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isFetchingEvents, setIsFetchingEvents] = useState(false);
  const [showConnectDialog, setShowConnectDialog] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<CalendarApproval | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [showSuggestDialog, setShowSuggestDialog] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [showCustomTime, setShowCustomTime] = useState(false);
  const [customTime, setCustomTime] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [meetingForm, setMeetingForm] = useState({
    title: "", attendee: "", notes: "", duration: "30",
  });

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data: accountData } = await (supabase as any)
        .from("calendar_accounts")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      setAccount(accountData || null);

      const { data: approvalsData } = await supabase
        .from("approvals")
        .select("*")
        .eq("user_id", user!.id)
        .eq("item_type", "calendar_event")
        .order("created_at", { ascending: false });
      setApprovals(approvalsData || []);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // =================== Week View Helpers ===================
  const getWeekDays = () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1 + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      return day;
    });
  };

  const weekDays = getWeekDays();

  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.start.dateTime);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // =================== Stats ===================
  const todayEvents = events.filter(e => {
    const d = new Date(e.start.dateTime);
    return d.toDateString() === new Date().toDateString();
  });

  const weekEvents = events.filter(e => {
    const d = new Date(e.start.dateTime);
    return d >= weekDays[0] && d <= weekDays[6];
  });

  const pendingCount = approvals.filter(a => a.status === "pending").length;

  // =================== Actions ===================
  const connectCalendar = async () => {
    if (!session) return;
    setIsConnecting(true);
    try {
      const redirectUri = `${window.location.origin}/oauth/callback`;
      localStorage.setItem("oauth_provider", "calendar");
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/calendar-oauth`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({ action: "get-auth-url", redirectUri }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to get auth URL");
      window.location.href = data.authUrl;
    } catch (err) {
      toast({ title: "Connection Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
      setIsConnecting(false);
    }
  };

  const fetchEvents = async () => {
    if (!session) return;
    setIsFetchingEvents(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fetch-calendar-events`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({}),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch events");
      setEvents(data.events || []);
      toast({ title: "Events Loaded", description: `Found ${data.events.length} upcoming events` });
    } catch (err) {
      toast({ title: "Fetch Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsFetchingEvents(false);
    }
  };

  const suggestMeeting = async () => {
    if (!session) return;
    setIsSuggesting(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-calendar-event`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({
            emailContext: {
              sender: meetingForm.attendee,
              subject: meetingForm.title,
              snippet: meetingForm.notes || `${meetingForm.duration} minute meeting`,
            },
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to suggest meeting");
      toast({ title: "Meeting Suggested! 🎉", description: "Check the suggestions below to approve" });
      setShowSuggestDialog(false);
      setMeetingForm({ title: "", attendee: "", notes: "", duration: "30" });
      loadData();
    } catch (err) {
      toast({ title: "Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleApprove = async (approval: CalendarApproval, selectedTime?: string) => {
    if (!session) return;
    setIsApproving(true);
    try {
      const eventData = JSON.parse(approval.description);
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/approve-calendar-event`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({
            approvalId: approval.id,
            selectedTime: selectedTime || eventData.suggested_times?.[0],
            action: "approve",
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to approve");
      setApprovals(prev => prev.map(a => a.id === approval.id ? { ...a, status: "approved" } : a));
      toast({ title: "Event Created! 🎉", description: "Meeting has been added to your Google Calendar" });
      setSelectedApproval(null);
    } catch (err) {
      toast({ title: "Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async (approval: CalendarApproval) => {
    if (!session) return;
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/approve-calendar-event`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({ approvalId: approval.id, action: "reject" }),
        }
      );
      if (!response.ok) throw new Error("Failed to reject");
      setApprovals(prev => prev.map(a => a.id === approval.id ? { ...a, status: "rejected" } : a));
      toast({ title: "Event Rejected", description: "Meeting suggestion dismissed" });
      setSelectedApproval(null);
    } catch (err) {
      toast({ title: "Failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    }
  };

  const disconnectCalendar = async () => {
    if (!session || !account) return;
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/calendar-oauth`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({ action: "disconnect", accountId: account.id }),
        }
      );
      if (!response.ok) throw new Error("Failed to disconnect");
      setAccount(null);
      setEvents([]);
      toast({ title: "Disconnected", description: "Google Calendar disconnected" });
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    }
  };

  return (
    <DashboardLayout>
<div className="space-y-6 pb-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#004737]">Calendar</h1>
            {account && (
              <div className="flex items-center gap-2 mt-1">
                <Calendar className="h-3.5 w-3.5 text-[#004737]" />
                <span className="text-sm text-gray-600">{account.email}</span>
                <button onClick={disconnectCalendar} className="text-gray-400 hover:text-red-500 text-xs">×</button>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            {!account ? (
              <Button size="sm" onClick={() => setShowConnectDialog(true)}
                className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold">
                <Link2 className="h-4 w-4 mr-1" /> Connect Calendar
              </Button>
            ) : (
              <>
                <Button size="sm" onClick={() => setShowSuggestDialog(true)}
  className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold whitespace-nowrap">
  <Sparkles className="h-4 w-4 mr-1" />
  <span className="hidden sm:inline">Add Meeting</span>
  <span className="sm:hidden">Add</span>
</Button>
<Button size="sm" onClick={fetchEvents} disabled={isFetchingEvents}
  className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold whitespace-nowrap">
  {isFetchingEvents ? <Loader2 className="h-4 w-4 sm:mr-1 animate-spin" /> : <RefreshCw className="h-4 w-4 sm:mr-1" />}
  <span className="hidden sm:inline">Sync</span>
</Button>
              </>
            )}
          </div>
        </div>

        {/* Stats */}
        {account && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
           {[
  { label: "Today", value: todayEvents.length, sub: "events",bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60"  },
  { label: "This Week", value: weekEvents.length, sub: "events", bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60" },
  { label: "Pending", value: pendingCount, sub: "suggestions",bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60" },
  { label: "Total", value: events.length, sub: "upcoming",bg: "bg-[#5FFFC1]/20", text: "text-[#004737]", sub_color: "text-[#004737]/60" },
].map((stat, i) => (
  <motion.div
    key={i}
    initial={{ opacity: 0, y: 20, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
    whileHover={{ scale: 1.05, y: -4 }}
    whileTap={{ scale: 0.97 }}
    className={`${stat.bg} rounded-2xl border-2 border-[#5FFFC1]/30 p-4 cursor-default relative overflow-hidden`}
  >
    {/* Background glow */}
    <motion.div
      animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
      transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
      className="absolute -top-4 -right-4 w-16 h-16 bg-[#5FFFC1]/20 rounded-full blur-xl"
    />
    
    <div className="relative z-10">
      {/* <div className="text-2xl mb-1">{stat.icon}</div> */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: i * 0.1 + 0.3 }}
        className={`text-3xl font-bold ${stat.text}`}
      >
        {stat.value}
      </motion.div>
      <div className={`text-xs mt-1 font-medium ${stat.sub_color}`}>
        {stat.label} {stat.sub}
      </div>
    </div>
  </motion.div>
))}
          </div>
        )}

        {/* Week View */}
        {account && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 rounded-2xl border-2 border-gray-200 overflow-hidden"
          >
            {/* Week Navigation */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50/50">
              <Button variant="ghost" size="icon" onClick={() => setWeekOffset(p => p - 1)} className="rounded-xl">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-center">
                <p className="font-semibold text-[#004737] text-sm">
                  {weekDays[0].toLocaleDateString("en-US", { month: "short", day: "numeric" })} –{" "}
                  {weekDays[6].toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
                {weekOffset !== 0 && (
                  <button onClick={() => setWeekOffset(0)} className="text-xs text-[#004737] hover:underline">
                    Back to this week
                  </button>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={() => setWeekOffset(p => p + 1)} className="rounded-xl">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Week Grid */}
            <div className="grid grid-cols-7 divide-x divide-gray-200">
              {weekDays.map((day, i) => {
                const dayEvents = getEventsForDay(day);
                const isToday = day.toDateString() === new Date().toDateString();
                const isWeekend = i >= 5;

                return (
                  <div key={i} className={`min-h-[140px] p-2 ${isToday ? "bg-[#5FFFC1]/5" : isWeekend ? "bg-gray-50/50" : ""}`}>
                    <div className="text-center mb-2">
                      <div className={`text-xs font-medium uppercase ${isToday ? "text-[#004737]" : "text-gray-400"}`}>
                        {DAY_NAMES[i]}
                      </div>
                      <div className={`mt-1 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold mx-auto ${
                        isToday ? "bg-[#5FFFC1] text-[#004737]" : "text-gray-700"
                      }`}>
                        {day.getDate()}
                      </div>
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map(event => (
                        <button
                          key={event.id}
                          onClick={() => setSelectedEvent(event)}
                          className="w-full text-left p-1.5 rounded-lg bg-[#004737]/10 hover:bg-[#004737]/20 transition-colors"
                        >
                          <div className="text-[10px] font-semibold truncate text-[#004737]">
                            {event.summary}
                          </div>
                          <div className="text-[9px] text-gray-500">
                            {formatTime(event.start.dateTime)}
                          </div>
                        </button>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[9px] text-[#004737] font-medium text-center">
                          +{dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Approvals Section */}
        <div>
          <h2 className="font-semibold text-[#004737] mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            AI Suggestions
            {pendingCount > 0 && (
              <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full">
                {pendingCount} pending
              </span>
            )}
          </h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : approvals.length === 0 ? (
            <div className="text-center py-10 bg-white/80 rounded-2xl border-2 border-dashed border-gray-200">
              <CalendarDays className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No suggestions yet</p>
              {account && (
                <Button size="sm" onClick={() => setShowSuggestDialog(true)}
                  className="mt-3 bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
                  <Sparkles className="h-4 w-4 mr-1" /> Suggest a Meeting
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-3">
              {approvals.map((approval, index) => {
                const eventData = JSON.parse(approval.description);
                return (
                  <motion.div
                    key={approval.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedApproval(approval)}
                    className={`bg-white/80 border-2 shadow-sm p-4 rounded-xl cursor-pointer transition-all hover:border-[#5FFFC1] ${
                      selectedApproval?.id === approval.id ? "border-[#5FFFC1] ring-2 ring-[#5FFFC1]/20" : "border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        approval.status === "pending" ? "bg-yellow-100 text-yellow-600"
                        : approval.status === "approved" ? "bg-[#5FFFC1]/30 text-[#004737]"
                        : "bg-gray-100 text-gray-500"
                      }`}>
                        <CalendarDays className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-sm truncate text-[#004737]">{eventData.title}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ml-2 ${
                            approval.status === "pending" ? "bg-yellow-100 text-yellow-700"
                            : approval.status === "approved" ? "bg-[#5FFFC1]/30 text-[#004737]"
                            : "bg-gray-100 text-gray-600"
                          }`}>
                            {approval.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {eventData.duration_minutes} min
                          </span>
                          {eventData.approved_time && (
                            <span className="flex items-center gap-1 text-[#004737]">
                              <CheckCircle className="h-3 w-3" />
                              {new Date(eventData.approved_time).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* =================== DIALOGS =================== */}

      {/* Connect Dialog */}
      <Dialog open={showConnectDialog} onOpenChange={setShowConnectDialog}>
        <DialogContent className="bg-white border-gray-200">
          <DialogHeader>
            <DialogTitle className="text-[#004737]">Connect Google Calendar</DialogTitle>
            <DialogDescription className="text-gray-700">
              Let your AI twin manage your meetings and suggest time slots.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Button className="w-full justify-start h-14 bg-white/80 border-2 border-gray-300 text-[#004737] hover:border-[#5FFFC1] hover:bg-[#5FFFC1]/10"
              onClick={connectCalendar} disabled={isConnecting}>
              {isConnecting ? <Loader2 className="h-5 w-5 mr-3 animate-spin" /> : <Calendar className="h-5 w-5 mr-3 text-blue-500" />}
              <div className="text-left">
                <div className="font-medium">Connect Google Calendar</div>
                <div className="text-xs text-gray-600">Allow twin to suggest and create meetings</div>
              </div>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Suggest Meeting Dialog */}
      <Dialog open={showSuggestDialog} onOpenChange={setShowSuggestDialog}>
        <DialogContent className="bg-white border-gray-200">
          <DialogHeader>
            <DialogTitle className="text-[#004737]">Suggest a Meeting</DialogTitle>
            <DialogDescription className="text-gray-700">
              Tell your twin about the meeting and it will suggest the best times.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-[#004737] mb-1 block">Meeting Title</label>
              <Input placeholder="e.g. Project Review" value={meetingForm.title}
                onChange={(e) => setMeetingForm(prev => ({ ...prev, title: e.target.value }))}
                className="border-gray-300 focus:border-[#5FFFC1]" />
            </div>
            <div>
              <label className="text-sm font-medium text-[#004737] mb-1 block">Attendee</label>
              <Input placeholder="e.g. john@example.com" value={meetingForm.attendee}
                onChange={(e) => setMeetingForm(prev => ({ ...prev, attendee: e.target.value }))}
                className="border-gray-300 focus:border-[#5FFFC1]" />
            </div>
            <div>
              <label className="text-sm font-medium text-[#004737] mb-1 block">Duration</label>
              <select value={meetingForm.duration}
                onChange={(e) => setMeetingForm(prev => ({ ...prev, duration: e.target.value }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#5FFFC1] focus:outline-none">
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-[#004737] mb-1 block">Notes (optional)</label>
              <Input placeholder="e.g. Discuss Q2 results" value={meetingForm.notes}
                onChange={(e) => setMeetingForm(prev => ({ ...prev, notes: e.target.value }))}
                className="border-gray-300 focus:border-[#5FFFC1]" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowSuggestDialog(false)} className="border-gray-300">Cancel</Button>
            <Button onClick={suggestMeeting} disabled={isSuggesting || !meetingForm.title || !meetingForm.attendee}
              className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
              {isSuggesting ? <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Suggesting...</> : <><Sparkles className="h-4 w-4 mr-1" />Suggest</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Approval Detail Dialog */}
      <Dialog open={!!selectedApproval} onOpenChange={() => { setSelectedApproval(null); setShowCustomTime(false); setCustomTime(""); }}>
        <DialogContent className="bg-white border-gray-200 max-w-md">
          {selectedApproval && (() => {
            const eventData = JSON.parse(selectedApproval.description);
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="text-[#004737]">{eventData.title}</DialogTitle>
                  <DialogDescription>{eventData.duration_minutes} min meeting</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <p className="text-sm text-gray-700">{eventData.description}</p>
                  </div>

                  {/* Approved Time */}
                  {selectedApproval.status === "approved" && eventData.approved_time && (
                    <div className="bg-[#5FFFC1]/10 p-3 rounded-xl border border-[#5FFFC1]/30">
                      <p className="text-xs font-medium text-[#004737] flex items-center gap-1 mb-1">
                        <CheckCircle className="h-3 w-3" /> Approved Time
                      </p>
                      <p className="text-sm font-medium text-gray-800">
                        📅 {new Date(eventData.approved_time).toLocaleString()}
                      </p>
                      {eventData.event_link && (
                        <a href={eventData.event_link} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline mt-1 block">
                          Open in Google Calendar ↗
                        </a>
                      )}
                    </div>
                  )}

                  {/* Suggested Times */}
                  {selectedApproval.status === "pending" && (
                    <div>
                      <p className="text-sm font-medium text-[#004737] mb-2 flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" /> Suggested Times
                      </p>
                      <div className="space-y-2">
                        {eventData.suggested_times?.map((time: string, i: number) => (
                          <div key={i} className="flex items-center justify-between p-3 bg-[#5FFFC1]/5 rounded-xl border border-[#5FFFC1]/30">
                            <span className="text-sm text-gray-800 flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 text-[#004737]" />
                              {new Date(time).toLocaleString()}
                            </span>
                            <Button size="sm" onClick={() => handleApprove(selectedApproval, time)}
                              disabled={isApproving}
                              className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
                              {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle className="h-3.5 w-3.5 mr-1" />Pick</>}
                            </Button>
                          </div>
                        ))}

                        {/* Custom Time */}
                        {!showCustomTime ? (
                          <Button variant="outline" size="sm" onClick={() => setShowCustomTime(true)}
                            className="w-full border-dashed border-2 border-[#5FFFC1]/50 text-[#004737] hover:bg-[#5FFFC1]/10">
                            <Clock className="h-4 w-4 mr-2" /> Pick a Custom Time
                          </Button>
                        ) : (
                          <div className="p-3 bg-gray-50 rounded-xl border border-[#5FFFC1]/30 space-y-2">
                            <input type="datetime-local" value={customTime}
                              onChange={(e) => setCustomTime(e.target.value)}
                              min={new Date().toISOString().slice(0, 16)}
                              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#5FFFC1] focus:outline-none" />
<div className="flex gap-2 flex-shrink-0">
                              <Button variant="outline" size="sm" onClick={() => { setShowCustomTime(false); setCustomTime(""); }}
                                className="border-gray-300">Cancel</Button>
                              <Button size="sm" disabled={!customTime || isApproving}
                                onClick={() => { if (customTime) { handleApprove(selectedApproval, new Date(customTime).toISOString()); setShowCustomTime(false); setCustomTime(""); }}}
                                className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold flex-1">
                                {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle className="h-3.5 w-3.5 mr-1" />Confirm</>}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Reject Button */}
                      <div className="flex justify-between mt-4 pt-3 border-t border-gray-100">
                        <Button variant="ghost" size="sm" onClick={() => handleReject(selectedApproval)}
                          className="text-red-500 hover:bg-red-50">
                          <X className="h-4 w-4 mr-1" /> Reject
                        </Button>
                        <Button size="sm" onClick={() => handleApprove(selectedApproval)} disabled={isApproving}
                          className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
                          {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckCircle className="h-3.5 w-3.5 mr-1" />Approve First</>}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Event Detail Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="bg-white border-gray-200 max-w-md">
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle className="text-[#004737]">{selectedEvent.summary}</DialogTitle>
                <DialogDescription>
                  {new Date(selectedEvent.start.dateTime).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="h-4 w-4 text-[#004737]" />
                  {formatTime(selectedEvent.start.dateTime)} – {formatTime(selectedEvent.end.dateTime)}
                </div>
                {selectedEvent.location && (
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    📍 {selectedEvent.location}
                  </div>
                )}
                {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    👥 {selectedEvent.attendees.length} attendees
                  </div>
                )}
                {selectedEvent.description && (
                  <div className="bg-gray-50 p-3 rounded-xl text-sm text-gray-700">
                    {selectedEvent.description}
                  </div>
                )}
                <a href={selectedEvent.htmlLink} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline block">
                  Open in Google Calendar ↗
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

    </DashboardLayout>
  );
};

export default CalendarPage;






