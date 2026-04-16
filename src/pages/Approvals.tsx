<<<<<<< HEAD
// import { useState, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { 
//   CheckCircle2, 
//   XCircle, 
//   Edit3, 
//   Mail, 
//   Calendar, 
//   ListTodo, 
//   Clock, 
//   Filter, 
//   Loader2, 
//   Lightbulb, 
//   Inbox,
//   MessageSquare,
//   FileText,
//   Zap,
//   Sparkles,
//   Target,
//   Shield,
//   UserCheck,
//   AlertCircle,
//   Send,
//   Briefcase,
//   TrendingUp,
//   Star,
//   Award,
//   CheckCheck,
//   X,
//   Pencil,
//   Eye
// } from "lucide-react";
// import { DashboardLayout } from "@/components/layouts/DashboardLayout";
// import { Button } from "@/components/ui/button";
// import { useToast } from "@/hooks/use-toast";
// import { supabase } from "@/integrations/supabase/client";
// import { useAuth } from "@/hooks/useAuth";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import { Textarea } from "@/components/ui/textarea";
// import { Badge } from "@/components/ui/badge";
// import { cn } from "@/lib/utils";

// interface ApprovalItem {
//   id: string;
//   item_type: string;
//   title: string;
//   description: string | null;
//   reference_id: string | null;
//   status: string;
//   created_at: string;
//   // Joined data for email drafts
//   draft_text?: string;
//   original_sender?: string;
//   original_subject?: string;
// }

// const Approvals = () => {
//   const { user } = useAuth();
//   const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
//   const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
//   const [isLoading, setIsLoading] = useState(true);
//   const [selectedItem, setSelectedItem] = useState<ApprovalItem | null>(null);
//   const [editContent, setEditContent] = useState("");
//   const [isEditing, setIsEditing] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);
//   const [hoveredAction, setHoveredAction] = useState<string | null>(null);
//   const { toast } = useToast();

//   useEffect(() => {
//     if (user) {
//       loadApprovals();
//     }
//   }, [user]);

//   const loadApprovals = async () => {
//     setIsLoading(true);
//     try {
//       // Load approvals
//       const { data: approvalsData, error: approvalsError } = await supabase
//         .from("approvals")
//         .select("*")
//         .eq("user_id", user!.id)
//         .order("created_at", { ascending: false });

//       if (approvalsError) throw approvalsError;

//       // For email type approvals, fetch the linked draft data
//       const enhancedApprovals = await Promise.all(
//         (approvalsData || []).map(async (approval) => {
//           if (approval.item_type === "email" && approval.reference_id) {
//             const { data: draft } = await supabase
//               .from("email_drafts")
//               .select("draft_text, original_sender, original_subject")
//               .eq("id", approval.reference_id)
//               .single();
            
//             if (draft) {
//               return {
//                 ...approval,
//                 draft_text: draft.draft_text,
//                 original_sender: draft.original_sender,
//                 original_subject: draft.original_subject,
//               };
//             }
//           }
//           return approval;
//         })
//       );

//       setApprovals(enhancedApprovals);
//     } catch (err) {
//       console.error("Error loading approvals:", err);
//       toast({
//         title: "Error",
//         description: "Failed to load approvals",
//         variant: "destructive",
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleApprove = async (item: ApprovalItem) => {
//     try {
//       // Update approval status
//       const { error: approvalError } = await supabase
//         .from("approvals")
//         .update({ status: "approved" })
//         .eq("id", item.id);

//       if (approvalError) throw approvalError;

//       // If it's an email draft, also update the draft status
//       if (item.item_type === "email" && item.reference_id) {
//         const { error: draftError } = await supabase
//           .from("email_drafts")
//           .update({ status: "approved" })
//           .eq("id", item.reference_id);

//         if (draftError) {
//           console.error("Error updating draft status:", draftError);
//         }
//       }

//       // Update local state
//       setApprovals(prev => prev.map(a => 
//         a.id === item.id ? { ...a, status: "approved" } : a
//       ));

//       toast({
//         title: "✅ Approved",
//         description: "The action has been successfully approved.",
//       });
//       setSelectedItem(null);
//     } catch (err) {
//       console.error("Approve error:", err);
//       toast({
//         title: "Error",
//         description: "Failed to approve item",
//         variant: "destructive",
//       });
//     }
//   };

//   const handleReject = async (item: ApprovalItem) => {
//     try {
//       // Update approval status
//       const { error: approvalError } = await supabase
//         .from("approvals")
//         .update({ status: "rejected" })
//         .eq("id", item.id);

//       if (approvalError) throw approvalError;

//       // If it's an email draft, also update the draft status
//       if (item.item_type === "email" && item.reference_id) {
//         const { error: draftError } = await supabase
//           .from("email_drafts")
//           .update({ status: "rejected" })
//           .eq("id", item.reference_id);

//         if (draftError) {
//           console.error("Error updating draft status:", draftError);
//         }
//       }

//       // Update local state
//       setApprovals(prev => prev.map(a => 
//         a.id === item.id ? { ...a, status: "rejected" } : a
//       ));

//       toast({
//         title: "❌ Rejected",
//         description: "The action has been rejected.",
//       });
//       setSelectedItem(null);
//     } catch (err) {
//       console.error("Reject error:", err);
//       toast({
//         title: "Error",
//         description: "Failed to reject item",
//         variant: "destructive",
//       });
//     }
//   };

//   const handleEdit = (item: ApprovalItem) => {
//     setSelectedItem(item);
//     setEditContent(item.draft_text || item.description || "");
//     setIsEditing(true);
//   };

//   const handleSaveEdit = async () => {
//     if (!selectedItem) return;
    
//     setIsSaving(true);
//     try {
//       // If it's an email draft, update the draft text
//       if (selectedItem.item_type === "email" && selectedItem.reference_id) {
//         const { error: draftError } = await supabase
//           .from("email_drafts")
//           .update({ draft_text: editContent })
//           .eq("id", selectedItem.reference_id);

//         if (draftError) throw draftError;
//       }

//       // Update the approval description
//       const { error: approvalError } = await supabase
//         .from("approvals")
//         .update({ description: editContent.substring(0, 200) + (editContent.length > 200 ? "..." : "") })
//         .eq("id", selectedItem.id);

//       if (approvalError) throw approvalError;

//       // Update local state
//       setApprovals(prev => prev.map(a => 
//         a.id === selectedItem.id 
//           ? { 
//               ...a, 
//               draft_text: selectedItem.item_type === "email" ? editContent : a.draft_text,
//               description: editContent.substring(0, 200) + (editContent.length > 200 ? "..." : "")
//             } 
//           : a
//       ));

//       toast({
//         title: "✨ Saved",
//         description: "Your changes have been saved successfully.",
//       });
//       setIsEditing(false);
//       setSelectedItem(null);
//     } catch (err) {
//       console.error("Save error:", err);
//       toast({
//         title: "Error",
//         description: "Failed to save changes",
//         variant: "destructive",
//       });
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const filteredApprovals = approvals.filter(item => 
//     filter === "all" ? true : item.status === filter
//   );

//   const pendingCount = approvals.filter(a => a.status === "pending").length;
//   const approvedCount = approvals.filter(a => a.status === "approved").length;
//   const rejectedCount = approvals.filter(a => a.status === "rejected").length;

//   const getIcon = (type: string) => {
//     switch (type) {
//       case "email": return Send;
//       case "task": return CheckCheck;
//       case "meeting": return Calendar;
//       case "insight": return Sparkles;
//       case "document": return FileText;
//       case "message": return MessageSquare;
//       case "project": return Briefcase;
//       case "review": return Star;
//       default: return Target;
//     }
//   };

//   const getIconColors = (type: string) => {
//     switch (type) {
//       case "email": return "bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-500";
//       case "task": return "bg-gradient-to-br from-[#5FFFC1]/20 to-[#32FFA2]/20 text-[#004737]";
//       case "meeting": return "bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-purple-500";
//       case "insight": return "bg-gradient-to-br from-amber-500/20 to-yellow-500/20 text-amber-500";
//       case "document": return "bg-gradient-to-br from-emerald-500/20 to-green-500/20 text-emerald-500";
//       case "message": return "bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-indigo-500";
//       case "project": return "bg-gradient-to-br from-orange-500/20 to-red-500/20 text-orange-500";
//       case "review": return "bg-gradient-to-br from-pink-500/20 to-rose-500/20 text-pink-500";
//       default: return "bg-gradient-to-br from-gray-200 to-gray-300 text-gray-600";
//     }
//   };

//   const getStatusConfig = (status: string) => {
//     switch (status) {
//       case "pending":
//         return {
//           color: "text-amber-500",
//           bg: "bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent",
//           border: "border-amber-500/20",
//           icon: AlertCircle,
//           glow: "shadow-lg shadow-amber-500/20"
//         };
//       case "approved":
//         return {
//           color: "text-emerald-500",
//           bg: "bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent",
//           border: "border-emerald-500/20",
//           icon: CheckCircle2,
//           glow: "shadow-lg shadow-emerald-500/20"
//         };
//       case "rejected":
//         return {
//           color: "text-rose-500",
//           bg: "bg-gradient-to-r from-rose-500/10 via-rose-500/5 to-transparent",
//           border: "border-rose-500/20",
//           icon: XCircle,
//           glow: "shadow-lg shadow-rose-500/20"
//         };
//       default:
//         return {
//           color: "text-gray-500",
//           bg: "bg-gray-100",
//           border: "border-gray-200",
//           icon: Inbox,
//           glow: ""
//         };
//     }
//   };

//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.1,
//         delayChildren: 0.1
//       }
//     }
//   };

//   const itemVariants = {
//     hidden: { y: 20, opacity: 0 },
//     visible: {
//       y: 0,
//       opacity: 1,
//       transition: {
//         type: "spring",
//         stiffness: 100,
//         damping: 15
//       }
//     }
//   };

//   return (
//     <DashboardLayout>
//       <div className="space-y-8">
//         {/* Enhanced Header */}
//         <motion.div
//           initial={{ opacity: 0, y: -20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6, type: "spring" }}
//           className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6"
//         >
//           <div className="space-y-3">
//             <div className="flex items-center gap-3">
//               <motion.div
//                 animate={{ rotate: [0, 10, 0] }}
//                 transition={{ duration: 2, repeat: Infinity }}
//                 className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#5FFFC1] to-[#32FFA2] flex items-center justify-center shadow-lg shadow-[#5FFFC1]/30"
//               >
//                 <CheckCheck className="h-6 w-6 text-white" />
//               </motion.div>
//               <div>
//                 <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-[#004737] via-[#003e34] to-[#004737] bg-clip-text text-transparent">
//                   Approvals
//                 </h1>
//                 <p className="text-gray-600 mt-1">
//                   Review and manage all AI-generated content
//                 </p>
//               </div>
//             </div>
            
//             {/* Stats Cards */}
//             <motion.div 
//               initial={{ opacity: 0, y: 10 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ delay: 0.2 }}
//               className="flex flex-wrap gap-3"
//             >
//               <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/20">
//                 <AlertCircle className="h-4 w-4 text-amber-500" />
//                 <span className="font-semibold text-amber-600">{pendingCount} Pending</span>
//               </div>
//               <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20">
//                 <CheckCircle2 className="h-4 w-4 text-emerald-500" />
//                 <span className="font-semibold text-emerald-600">{approvedCount} Approved</span>
//               </div>
//               <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500/10 to-rose-500/5 border border-rose-500/20">
//                 <XCircle className="h-4 w-4 text-rose-500" />
//                 <span className="font-semibold text-rose-600">{rejectedCount} Rejected</span>
//               </div>
//             </motion.div>
//           </div>
          
//           {/* Filter Controls */}
//           <motion.div 
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ delay: 0.3 }}
//             className="flex flex-col gap-3"
//           >
//             <div className="flex items-center gap-2 text-gray-600">
//               <Filter className="h-5 w-5" />
//               <span className="text-sm font-medium">Filter by status</span>
//             </div>
//             <div className="flex flex-wrap gap-2">
//               {(["all", "pending", "approved", "rejected"] as const).map((status) => (
//                 <motion.button
//                   key={status}
//                   whileHover={{ scale: 1.05 }}
//                   whileTap={{ scale: 0.95 }}
//                   onClick={() => setFilter(status)}
//                   className={cn(
//                     "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 relative overflow-hidden group",
//                     filter === status 
//                       ? status === "all" 
//                         ? "bg-gradient-to-r from-[#004737] to-[#003e34] text-white shadow-lg" 
//                         : status === "pending"
//                         ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30"
//                         : status === "approved"
//                         ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30"
//                         : "bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/30"
//                       : "bg-white/80 backdrop-blur-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100/80 border border-gray-200"
//                   )}
//                 >
//                   <span className="relative z-10 capitalize">
//                     {status}
//                   </span>
//                   {filter === status && (
//                     <motion.div
//                       layoutId="filter-indicator"
//                       className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"
//                     />
//                   )}
//                 </motion.button>
//               ))}
//             </div>
//           </motion.div>
//         </motion.div>

//         {/* Loading State */}
//         {isLoading ? (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className="flex flex-col items-center justify-center py-20"
//           >
//             <motion.div
//               animate={{ rotate: 360 }}
//               transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
//               className="h-16 w-16 rounded-full bg-gradient-to-r from-[#5FFFC1] via-[#32FFA2] to-[#5FFFC1] p-1 mb-6"
//             >
//               <div className="h-full w-full rounded-full bg-white flex items-center justify-center">
//                 <Loader2 className="h-8 w-8 text-[#004737] animate-spin" />
//               </div>
//             </motion.div>
//             <p className="text-gray-600 text-lg">Loading approvals...</p>
//           </motion.div>
//         ) : (
//           /* Approvals List */
//           <motion.div
//             variants={containerVariants}
//             initial="hidden"
//             animate="visible"
//             className="space-y-4"
//           >
//             {filteredApprovals.map((item, index) => {
//               const Icon = getIcon(item.item_type);
//               const preview = item.draft_text || item.description;
//               const statusConfig = getStatusConfig(item.status);
//               const StatusIcon = statusConfig.icon;
              
//               return (
//                 <motion.div
//                   key={item.id}
//                   variants={itemVariants}
//                   whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
//                   className={cn(
//                     "bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg p-6 rounded-2xl relative overflow-hidden group",
//                     item.status === "pending" && "border-l-4 border-l-[#5FFFC1] shadow-lg shadow-[#5FFFC1]/20"
//                   )}
//                 >
//                   {/* Animated background for pending items */}
//                   {item.status === "pending" && (
//                     <motion.div
//                       animate={{ 
//                         x: ["-100%", "100%"],
//                         opacity: [0, 0.3, 0]
//                       }}
//                       transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
//                       className="absolute inset-0 bg-gradient-to-r from-transparent via-[#5FFFC1]/10 to-transparent"
//                     />
//                   )}
                  
//                   <div className="flex items-start gap-6 relative z-10">
//                     {/* Enhanced Icon Container */}
//                     <motion.div
//                       whileHover={{ scale: 1.1, rotate: 5 }}
//                       transition={{ duration: 0.3 }}
//                       className={cn(
//                         "h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg relative overflow-hidden",
//                         getIconColors(item.item_type)
//                       )}
//                     >
//                       <Icon className="h-8 w-8" />
//                       {/* Inner glow effect */}
//                       <motion.div
//                         animate={{ 
//                           scale: [1, 1.2, 1],
//                           opacity: [0.3, 0.6, 0.3]
//                         }}
//                         transition={{ duration: 2, repeat: Infinity }}
//                         className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
//                       />
//                     </motion.div>
                    
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-start justify-between gap-4 mb-3">
//                         <div className="space-y-1">
//                           <h3 className="font-bold text-xl text-[#004737]">{item.title}</h3>
//                           {item.item_type === "email" && item.original_sender && (
//                             <div className="flex items-center gap-2 text-sm">
//                               <Mail className="h-3 w-3 text-gray-500" />
//                               <span className="text-gray-600">To: {item.original_sender}</span>
//                             </div>
//                           )}
//                         </div>
//                         <motion.div
//                           whileHover={{ scale: 1.05 }}
//                           className={cn(
//                             "px-4 py-2 rounded-xl flex items-center gap-2",
//                             statusConfig.bg,
//                             statusConfig.border,
//                             statusConfig.glow
//                           )}
//                         >
//                           <StatusIcon className={cn("h-4 w-4", statusConfig.color)} />
//                           <span className={cn("text-sm font-semibold capitalize", statusConfig.color)}>
//                             {item.status}
//                           </span>
//                         </motion.div>
//                       </div>

//                       {/* Preview Content */}
//                       {preview && (
//                         <motion.div
//                           initial={{ height: 0, opacity: 0 }}
//                           animate={{ height: "auto", opacity: 1 }}
//                           transition={{ duration: 0.3 }}
//                           className="bg-gradient-to-r from-gray-100/80 to-gray-50/80 p-5 rounded-xl mt-4 mb-6 border border-gray-200/50"
//                         >
//                           <div className="flex items-center gap-2 mb-2">
//                             <Eye className="h-4 w-4 text-gray-500" />
//                             <span className="text-sm font-medium text-gray-600">Preview</span>
//                           </div>
//                           <p className="text-gray-700 text-sm line-clamp-4 whitespace-pre-wrap leading-relaxed">
//                             {preview}
//                           </p>
//                         </motion.div>
//                       )}

//                       {/* Footer with Actions */}
//                       <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
//                         <motion.div 
//                           whileHover={{ x: 5 }}
//                           className="flex items-center gap-2 text-sm text-gray-600"
//                         >
//                           <Clock className="h-4 w-4" />
//                           <span>{new Date(item.created_at).toLocaleString()}</span>
//                         </motion.div>

//                         {/* Action Buttons */}
//                         {item.status === "pending" && (
//                           <motion.div 
//                             className="flex items-center gap-3"
//                             onMouseLeave={() => setHoveredAction(null)}
//                           >
//                             {/* Edit Button */}
//                             {(item.item_type === "email" || item.description) && (
//                               <motion.div
//                                 onHoverStart={() => setHoveredAction(`edit-${item.id}`)}
//                                 onHoverEnd={() => setHoveredAction(null)}
//                               >
//                                 <Button
//                                   variant="ghost"
//                                   size="sm"
//                                   onClick={() => handleEdit(item)}
//                                   className={cn(
//                                     "rounded-xl border transition-all duration-300 group/edit",
//                                     hoveredAction === `edit-${item.id}`
//                                       ? "border-blue-500 bg-blue-500/10 text-blue-600"
//                                       : "border-gray-200 text-gray-700 hover:bg-gray-100/80"
//                                   )}
//                                 >
//                                   <motion.div
//                                     animate={{ rotate: hoveredAction === `edit-${item.id}` ? [0, 10, 0] : 0 }}
//                                     transition={{ duration: 0.3 }}
//                                   >
//                                     <Edit3 className="h-4 w-4 mr-2" />
//                                   </motion.div>
//                                   Edit
//                                 </Button>
//                               </motion.div>
//                             )}
                            
//                             {/* Reject Button */}
//                             <motion.div
//                               onHoverStart={() => setHoveredAction(`reject-${item.id}`)}
//                               onHoverEnd={() => setHoveredAction(null)}
//                             >
//                               <Button
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={() => handleReject(item)}
//                                 className={cn(
//                                   "rounded-xl border transition-all duration-300 group/reject",
//                                   hoveredAction === `reject-${item.id}`
//                                     ? "border-rose-500 bg-rose-500/10 text-rose-600"
//                                     : "border-gray-200 text-gray-700 hover:bg-gray-100/80 hover:text-rose-600"
//                                 )}
//                               >
//                                 <motion.div
//                                   animate={{ rotate: hoveredAction === `reject-${item.id}` ? [0, -10, 0] : 0 }}
//                                   transition={{ duration: 0.3 }}
//                                 >
//                                   <XCircle className="h-4 w-4 mr-2" />
//                                 </motion.div>
//                                 Reject
//                               </Button>
//                             </motion.div>
                            
//                             {/* Approve Button */}
//                             <motion.div
//                               onHoverStart={() => setHoveredAction(`approve-${item.id}`)}
//                               onHoverEnd={() => setHoveredAction(null)}
//                             >
//                               <Button
//                                 size="sm"
//                                 onClick={() => handleApprove(item)}
//                                 className={cn(
//                                   "rounded-xl border transition-all duration-300 group/approve relative overflow-hidden",
//                                   "bg-gradient-to-r from-[#5FFFC1] to-[#32FFA2] text-[#004737] font-bold",
//                                   hoveredAction === `approve-${item.id}` && "scale-105"
//                                 )}
//                               >
//                                 {/* Shine effect on hover */}
//                                 {hoveredAction === `approve-${item.id}` && (
//                                   <motion.div
//                                     initial={{ x: "-100%" }}
//                                     animate={{ x: "100%" }}
//                                     transition={{ duration: 0.5 }}
//                                     className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
//                                   />
//                                 )}
                                
//                                 <motion.div
//                                   animate={{ 
//                                     rotate: hoveredAction === `approve-${item.id}` ? [0, 360] : 0,
//                                     scale: hoveredAction === `approve-${item.id}` ? 1.2 : 1
//                                   }}
//                                   transition={{ duration: 0.4 }}
//                                 >
//                                   <CheckCircle2 className="h-4 w-4 mr-2" />
//                                 </motion.div>
//                                 <span className="relative z-10">Approve</span>
//                               </Button>
//                             </motion.div>
//                           </motion.div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </motion.div>
//               );
//             })}

//             {/* Empty State */}
//             {filteredApprovals.length === 0 && (
//               <motion.div
//                 initial={{ opacity: 0, scale: 0.9 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 className="text-center py-16"
//               >
//                 <motion.div
//                   animate={{ y: [0, -10, 0] }}
//                   transition={{ duration: 2, repeat: Infinity }}
//                   className="h-24 w-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-lg"
//                 >
//                   <Inbox className="h-12 w-12 text-gray-400" />
//                 </motion.div>
//                 <h3 className="font-bold text-2xl mb-3 bg-gradient-to-r from-gray-400 to-gray-600 bg-clip-text text-transparent">
//                   {filter === "all" 
//                     ? "No approvals yet" 
//                     : `No ${filter} approvals`}
//                 </h3>
//                 <p className="text-gray-600 max-w-md mx-auto">
//                   {filter === "all" 
//                     ? "AI-generated items will appear here for your review. Create some content to get started!" 
//                     : `Try changing filters or create new content to see ${filter} approvals.`}
//                 </p>
//               </motion.div>
//             )}
//           </motion.div>
//         )}
//       </div>

//       {/* Enhanced Edit Dialog */}
//       <Dialog open={isEditing} onOpenChange={setIsEditing}>
//         <DialogContent className="max-w-4xl bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-2xl">
//           <DialogHeader>
//             <motion.div
//               initial={{ opacity: 0, y: -10 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="space-y-2"
//             >
//               <div className="flex items-center gap-3">
//                 <div className="h-10 w-10 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
//                   <Pencil className="h-5 w-5 text-white" />
//                 </div>
//                 <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-[#004737] to-[#003e34] bg-clip-text text-transparent">
//                   Edit {selectedItem?.item_type === "email" ? "Email Draft" : "Content"}
//                 </DialogTitle>
//               </div>
//               <DialogDescription className="text-gray-600">
//                 Make changes to the content below. Your edits will be saved immediately.
//               </DialogDescription>
//             </motion.div>
//           </DialogHeader>
          
//           {selectedItem?.item_type === "email" && selectedItem.original_subject && (
//             <motion.div
//               initial={{ opacity: 0, x: -20 }}
//               animate={{ opacity: 1, x: 0 }}
//               className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100"
//             >
//               <div className="space-y-2">
//                 <div className="flex items-center gap-2">
//                   <Mail className="h-4 w-4 text-blue-500" />
//                   <span className="font-medium text-blue-700">Subject:</span>
//                   <span className="text-blue-600">Re: {selectedItem.original_subject}</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <UserCheck className="h-4 w-4 text-blue-500" />
//                   <span className="font-medium text-blue-700">Recipient:</span>
//                   <span className="text-blue-600">{selectedItem.original_sender}</span>
//                 </div>
//               </div>
//             </motion.div>
//           )}
          
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.1 }}
//           >
//             <Textarea
//               value={editContent}
//               onChange={(e) => setEditContent(e.target.value)}
//               className="min-h-[400px] font-sans text-base border-gray-300 rounded-xl p-6 text-gray-800 resize-none focus:ring-2 focus:ring-[#5FFFC1]/50 focus:border-[#5FFFC1] transition-all duration-300"
//               placeholder="Start editing your content here..."
//             />
//           </motion.div>
          
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.2 }}
//             className="flex justify-end gap-3 mt-6"
//           >
//             <Button 
//               variant="outline" 
//               onClick={() => setIsEditing(false)}
//               className="rounded-xl border-gray-300 text-gray-700 hover:bg-gray-100/80 hover:text-gray-900 px-6 py-2"
//             >
//               Cancel
//             </Button>
//             <motion.button
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={handleSaveEdit} 
//               disabled={isSaving}
//               className="relative px-6 py-2 rounded-xl bg-gradient-to-r from-[#5FFFC1] to-[#32FFA2] text-[#004737] font-bold shadow-lg shadow-[#5FFFC1]/30 overflow-hidden group"
//             >
//               {/* Animated background */}
//               <motion.div
//                 animate={{ 
//                   x: ["-100%", "100%"],
//                   opacity: [0, 0.5, 0]
//                 }}
//                 transition={{ duration: 2, repeat: Infinity }}
//                 className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
//               />
              
//               <span className="relative z-10 flex items-center gap-2">
//                 {isSaving ? (
//                   <>
//                     <Loader2 className="h-4 w-4 animate-spin" />
//                     Saving...
//                   </>
//                 ) : (
//                   <>
//                     <CheckCircle2 className="h-4 w-4" />
//                     Save Changes
//                   </>
//                 )}
//               </span>
//             </motion.button>
//           </motion.div>
//         </DialogContent>
//       </Dialog>
//     </DashboardLayout>
//   );
// };

// export default Approvals;


import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Mail, Calendar, CheckCircle, XCircle, Send,
  Clock, Loader2, Inbox, Sparkles, Bot
} from "lucide-react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface ActivityItem {
  id: string;
  item_type: string;
  title: string;
  status: string;
  created_at: string;
}

const getConfig = (type: string, status: string) => {
  const icons: Record<string, any> = {
    email: Mail,
    calendar_event: Calendar,
    meeting: Calendar,
    default: Sparkles,
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-600 border-yellow-200",
    approved: "bg-[#5FFFC1]/20 text-[#004737] border-[#5FFFC1]/40",
    rejected: "bg-red-100 text-red-500 border-red-200",
    sent: "bg-blue-100 text-blue-600 border-blue-200",
  };

  const statusIcons: Record<string, any> = {
    pending: Clock,
    approved: CheckCircle,
    rejected: XCircle,
    sent: Send,
  };

  const actions: Record<string, string> = {
    email: "Drafted an email reply",
    calendar_event: "Suggested a meeting",
    meeting: "Suggested a meeting",
    default: "Performed an action",
  };

  return {
    Icon: icons[type] || icons.default,
    statusClass: statusColors[status] || statusColors.pending,
    StatusIcon: statusIcons[status] || statusIcons.pending,
    action: actions[type] || actions.default,
  };
};

const TwinActivity = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  useEffect(() => {
    if (user) loadActivities();
  }, [user]);

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
=======
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  Mail, 
  Calendar, 
  ListTodo, 
  Clock, 
  Filter, 
  Loader2, 
  Lightbulb, 
  Inbox,
  MessageSquare,
  FileText,
  Zap,
  Sparkles,
  Target,
  Shield,
  UserCheck,
  AlertCircle,
  Send,
  Briefcase,
  TrendingUp,
  Star,
  Award,
  CheckCheck,
  X,
  Pencil,
  Eye
} from "lucide-react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ApprovalItem {
  id: string;
  item_type: string;
  title: string;
  description: string | null;
  reference_id: string | null;
  status: string;
  created_at: string;
  // Joined data for email drafts
  draft_text?: string;
  original_sender?: string;
  original_subject?: string;
}

const Approvals = () => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ApprovalItem | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hoveredAction, setHoveredAction] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadApprovals();
    }
  }, [user]);

  const loadApprovals = async () => {
    setIsLoading(true);
    try {
      // Load approvals
      const { data: approvalsData, error: approvalsError } = await supabase
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
        .from("approvals")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
<<<<<<< HEAD
      setActivities(data || []);
    } catch (err) {
      console.error(err);
=======

      if (approvalsError) throw approvalsError;

      // For email type approvals, fetch the linked draft data
      const enhancedApprovals = await Promise.all(
        (approvalsData || []).map(async (approval) => {
          if (approval.item_type === "email" && approval.reference_id) {
            const { data: draft } = await supabase
              .from("email_drafts")
              .select("draft_text, original_sender, original_subject")
              .eq("id", approval.reference_id)
              .single();
            
            if (draft) {
              return {
                ...approval,
                draft_text: draft.draft_text,
                original_sender: draft.original_sender,
                original_subject: draft.original_subject,
              };
            }
          }
          return approval;
        })
      );

      setApprovals(enhancedApprovals);
    } catch (err) {
      console.error("Error loading approvals:", err);
      toast({
        title: "Error",
        description: "Failed to load approvals",
        variant: "destructive",
      });
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
    } finally {
      setIsLoading(false);
    }
  };

<<<<<<< HEAD
  const filtered = activities.filter(a =>
    filter === "all" ? true : a.status === filter
  );

  const counts = {
    pending: activities.filter(a => a.status === "pending").length,
    approved: activities.filter(a => a.status === "approved").length,
    rejected: activities.filter(a => a.status === "rejected").length,
  };

  // Group by date
  const grouped = filtered.reduce((acc, item) => {
    const date = new Date(item.created_at).toLocaleDateString("en-US", {
      weekday: "long", month: "long", day: "numeric"
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, ActivityItem[]>);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#004737]">Twin Activity</h1>
            <p className="text-sm text-gray-500 mt-1">Everything your AI twin has done</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 border-2 border-[#5FFFC1]/30 flex items-center justify-center">
            <Bot className="h-5 w-5 text-[#004737]" />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
  {[
    { label: "Pending", value: counts.pending, sub: "awaiting review" },
    { label: "Approved", value: counts.approved, sub: "by you" },
    { label: "Rejected", value: counts.rejected, sub: "declined" },
  ].map((stat, i) => (
    <motion.div
      key={i}
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
      whileHover={{ scale: 1.05, y: -4 }}
      className="bg-[#5FFFC1]/20 rounded-2xl border-2 border-[#5FFFC1]/30 p-4 relative overflow-hidden"
    >
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
        className="absolute -top-4 -right-4 w-16 h-16 bg-[#5FFFC1]/20 rounded-full blur-xl"
      />
      <div className="relative z-10">
        <div className="text-3xl font-bold text-[#004737]">{stat.value}</div>
        <div className="text-xs mt-1 font-medium text-[#004737]/60">{stat.label} {stat.sub}</div>
      </div>
    </motion.div>
  ))}
</div>

        {/* Filter */}
        <div className="flex gap-2 flex-wrap">
          {(["all", "pending", "approved", "rejected"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                filter === f
                  ? "bg-[#004737] text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-[#5FFFC1]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Activity Feed */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Inbox className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No activity yet</p>
            <p className="text-gray-400 text-sm mt-1">Your twin's actions will appear here</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([date, items]) => (
              <div key={date}>
                {/* Date Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{date}</div>
                  <div className="flex-1 h-px bg-gray-100" />
                </div>

                {/* Items */}
                <div className="space-y-2">
                  {items.map((item, i) => {
                    const { Icon, statusClass, StatusIcon, action } = getConfig(item.item_type, item.status);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-4 bg-white/80 border border-gray-100 rounded-xl p-4 shadow-sm"
                      >
                        {/* Icon */}
                        <div className="w-9 h-9 rounded-lg bg-[#5FFFC1]/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="h-4 w-4 text-[#004737]" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            <span className="text-[#004737]">Twin</span> {action}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{item.title}</p>
                        </div>

                        {/* Time */}
                        <div className="text-xs text-gray-400 flex-shrink-0 hidden sm:block">
                          {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>

                        {/* Status Badge */}
                        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-medium flex-shrink-0 ${statusClass}`}>
                          <StatusIcon className="h-3 w-3" />
                          <span className="hidden sm:inline capitalize">{item.status}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
=======
  const handleApprove = async (item: ApprovalItem) => {
    try {
      // Update approval status
      const { error: approvalError } = await supabase
        .from("approvals")
        .update({ status: "approved" })
        .eq("id", item.id);

      if (approvalError) throw approvalError;

      // If it's an email draft, also update the draft status
      if (item.item_type === "email" && item.reference_id) {
        const { error: draftError } = await supabase
          .from("email_drafts")
          .update({ status: "approved" })
          .eq("id", item.reference_id);

        if (draftError) {
          console.error("Error updating draft status:", draftError);
        }
      }

      // Update local state
      setApprovals(prev => prev.map(a => 
        a.id === item.id ? { ...a, status: "approved" } : a
      ));

      toast({
        title: "✅ Approved",
        description: "The action has been successfully approved.",
      });
      setSelectedItem(null);
    } catch (err) {
      console.error("Approve error:", err);
      toast({
        title: "Error",
        description: "Failed to approve item",
        variant: "destructive",
      });
    }
  };

  const handleReject = async (item: ApprovalItem) => {
    try {
      // Update approval status
      const { error: approvalError } = await supabase
        .from("approvals")
        .update({ status: "rejected" })
        .eq("id", item.id);

      if (approvalError) throw approvalError;

      // If it's an email draft, also update the draft status
      if (item.item_type === "email" && item.reference_id) {
        const { error: draftError } = await supabase
          .from("email_drafts")
          .update({ status: "rejected" })
          .eq("id", item.reference_id);

        if (draftError) {
          console.error("Error updating draft status:", draftError);
        }
      }

      // Update local state
      setApprovals(prev => prev.map(a => 
        a.id === item.id ? { ...a, status: "rejected" } : a
      ));

      toast({
        title: "❌ Rejected",
        description: "The action has been rejected.",
      });
      setSelectedItem(null);
    } catch (err) {
      console.error("Reject error:", err);
      toast({
        title: "Error",
        description: "Failed to reject item",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (item: ApprovalItem) => {
    setSelectedItem(item);
    setEditContent(item.draft_text || item.description || "");
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedItem) return;
    
    setIsSaving(true);
    try {
      // If it's an email draft, update the draft text
      if (selectedItem.item_type === "email" && selectedItem.reference_id) {
        const { error: draftError } = await supabase
          .from("email_drafts")
          .update({ draft_text: editContent })
          .eq("id", selectedItem.reference_id);

        if (draftError) throw draftError;
      }

      // Update the approval description
      const { error: approvalError } = await supabase
        .from("approvals")
        .update({ description: editContent.substring(0, 200) + (editContent.length > 200 ? "..." : "") })
        .eq("id", selectedItem.id);

      if (approvalError) throw approvalError;

      // Update local state
      setApprovals(prev => prev.map(a => 
        a.id === selectedItem.id 
          ? { 
              ...a, 
              draft_text: selectedItem.item_type === "email" ? editContent : a.draft_text,
              description: editContent.substring(0, 200) + (editContent.length > 200 ? "..." : "")
            } 
          : a
      ));

      toast({
        title: "✨ Saved",
        description: "Your changes have been saved successfully.",
      });
      setIsEditing(false);
      setSelectedItem(null);
    } catch (err) {
      console.error("Save error:", err);
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const filteredApprovals = approvals.filter(item => 
    filter === "all" ? true : item.status === filter
  );

  const pendingCount = approvals.filter(a => a.status === "pending").length;
  const approvedCount = approvals.filter(a => a.status === "approved").length;
  const rejectedCount = approvals.filter(a => a.status === "rejected").length;

  const getIcon = (type: string) => {
    switch (type) {
      case "email": return Send;
      case "task": return CheckCheck;
      case "meeting": return Calendar;
      case "insight": return Sparkles;
      case "document": return FileText;
      case "message": return MessageSquare;
      case "project": return Briefcase;
      case "review": return Star;
      default: return Target;
    }
  };

  const getIconColors = (type: string) => {
    switch (type) {
      case "email": return "bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-500";
      case "task": return "bg-gradient-to-br from-[#5FFFC1]/20 to-[#32FFA2]/20 text-[#004737]";
      case "meeting": return "bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-purple-500";
      case "insight": return "bg-gradient-to-br from-amber-500/20 to-yellow-500/20 text-amber-500";
      case "document": return "bg-gradient-to-br from-emerald-500/20 to-green-500/20 text-emerald-500";
      case "message": return "bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-indigo-500";
      case "project": return "bg-gradient-to-br from-orange-500/20 to-red-500/20 text-orange-500";
      case "review": return "bg-gradient-to-br from-pink-500/20 to-rose-500/20 text-pink-500";
      default: return "bg-gradient-to-br from-gray-200 to-gray-300 text-gray-600";
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return {
          color: "text-amber-500",
          bg: "bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent",
          border: "border-amber-500/20",
          icon: AlertCircle,
          glow: "shadow-lg shadow-amber-500/20"
        };
      case "approved":
        return {
          color: "text-emerald-500",
          bg: "bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent",
          border: "border-emerald-500/20",
          icon: CheckCircle2,
          glow: "shadow-lg shadow-emerald-500/20"
        };
      case "rejected":
        return {
          color: "text-rose-500",
          bg: "bg-gradient-to-r from-rose-500/10 via-rose-500/5 to-transparent",
          border: "border-rose-500/20",
          icon: XCircle,
          glow: "shadow-lg shadow-rose-500/20"
        };
      default:
        return {
          color: "text-gray-500",
          bg: "bg-gray-100",
          border: "border-gray-200",
          icon: Inbox,
          glow: ""
        };
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#5FFFC1] to-[#32FFA2] flex items-center justify-center shadow-lg shadow-[#5FFFC1]/30"
              >
                <CheckCheck className="h-6 w-6 text-white" />
              </motion.div>
              <div>
                <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-[#004737] via-[#003e34] to-[#004737] bg-clip-text text-transparent">
                  Approvals
                </h1>
                <p className="text-gray-600 mt-1">
                  Review and manage all AI-generated content
                </p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap gap-3"
            >
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/20">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                <span className="font-semibold text-amber-600">{pendingCount} Pending</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="font-semibold text-emerald-600">{approvedCount} Approved</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500/10 to-rose-500/5 border border-rose-500/20">
                <XCircle className="h-4 w-4 text-rose-500" />
                <span className="font-semibold text-rose-600">{rejectedCount} Rejected</span>
              </div>
            </motion.div>
          </div>
          
          {/* Filter Controls */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center gap-2 text-gray-600">
              <Filter className="h-5 w-5" />
              <span className="text-sm font-medium">Filter by status</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["all", "pending", "approved", "rejected"] as const).map((status) => (
                <motion.button
                  key={status}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilter(status)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 relative overflow-hidden group",
                    filter === status 
                      ? status === "all" 
                        ? "bg-gradient-to-r from-[#004737] to-[#003e34] text-white shadow-lg" 
                        : status === "pending"
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30"
                        : status === "approved"
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30"
                        : "bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/30"
                      : "bg-white/80 backdrop-blur-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100/80 border border-gray-200"
                  )}
                >
                  <span className="relative z-10 capitalize">
                    {status}
                  </span>
                  {filter === status && (
                    <motion.div
                      layoutId="filter-indicator"
                      className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Loading State */}
        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="h-16 w-16 rounded-full bg-gradient-to-r from-[#5FFFC1] via-[#32FFA2] to-[#5FFFC1] p-1 mb-6"
            >
              <div className="h-full w-full rounded-full bg-white flex items-center justify-center">
                <Loader2 className="h-8 w-8 text-[#004737] animate-spin" />
              </div>
            </motion.div>
            <p className="text-gray-600 text-lg">Loading approvals...</p>
          </motion.div>
        ) : (
          /* Approvals List */
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {filteredApprovals.map((item, index) => {
              const Icon = getIcon(item.item_type);
              const preview = item.draft_text || item.description;
              const statusConfig = getStatusConfig(item.status);
              const StatusIcon = statusConfig.icon;
              
              return (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                  className={cn(
                    "bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg p-6 rounded-2xl relative overflow-hidden group",
                    item.status === "pending" && "border-l-4 border-l-[#5FFFC1] shadow-lg shadow-[#5FFFC1]/20"
                  )}
                >
                  {/* Animated background for pending items */}
                  {item.status === "pending" && (
                    <motion.div
                      animate={{ 
                        x: ["-100%", "100%"],
                        opacity: [0, 0.3, 0]
                      }}
                      transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-[#5FFFC1]/10 to-transparent"
                    />
                  )}
                  
                  <div className="flex items-start gap-6 relative z-10">
                    {/* Enhanced Icon Container */}
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.3 }}
                      className={cn(
                        "h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg relative overflow-hidden",
                        getIconColors(item.item_type)
                      )}
                    >
                      <Icon className="h-8 w-8" />
                      {/* Inner glow effect */}
                      <motion.div
                        animate={{ 
                          scale: [1, 1.2, 1],
                          opacity: [0.3, 0.6, 0.3]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                      />
                    </motion.div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="space-y-1">
                          <h3 className="font-bold text-xl text-[#004737]">{item.title}</h3>
                          {item.item_type === "email" && item.original_sender && (
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-3 w-3 text-gray-500" />
                              <span className="text-gray-600">To: {item.original_sender}</span>
                            </div>
                          )}
                        </div>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          className={cn(
                            "px-4 py-2 rounded-xl flex items-center gap-2",
                            statusConfig.bg,
                            statusConfig.border,
                            statusConfig.glow
                          )}
                        >
                          <StatusIcon className={cn("h-4 w-4", statusConfig.color)} />
                          <span className={cn("text-sm font-semibold capitalize", statusConfig.color)}>
                            {item.status}
                          </span>
                        </motion.div>
                      </div>

                      {/* Preview Content */}
                      {preview && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          className="bg-gradient-to-r from-gray-100/80 to-gray-50/80 p-5 rounded-xl mt-4 mb-6 border border-gray-200/50"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Eye className="h-4 w-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-600">Preview</span>
                          </div>
                          <p className="text-gray-700 text-sm line-clamp-4 whitespace-pre-wrap leading-relaxed">
                            {preview}
                          </p>
                        </motion.div>
                      )}

                      {/* Footer with Actions */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
                        <motion.div 
                          whileHover={{ x: 5 }}
                          className="flex items-center gap-2 text-sm text-gray-600"
                        >
                          <Clock className="h-4 w-4" />
                          <span>{new Date(item.created_at).toLocaleString()}</span>
                        </motion.div>

                        {/* Action Buttons */}
                        {item.status === "pending" && (
                          <motion.div 
                            className="flex items-center gap-3"
                            onMouseLeave={() => setHoveredAction(null)}
                          >
                            {/* Edit Button */}
                            {(item.item_type === "email" || item.description) && (
                              <motion.div
                                onHoverStart={() => setHoveredAction(`edit-${item.id}`)}
                                onHoverEnd={() => setHoveredAction(null)}
                              >
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(item)}
                                  className={cn(
                                    "rounded-xl border transition-all duration-300 group/edit",
                                    hoveredAction === `edit-${item.id}`
                                      ? "border-blue-500 bg-blue-500/10 text-blue-600"
                                      : "border-gray-200 text-gray-700 hover:bg-gray-100/80"
                                  )}
                                >
                                  <motion.div
                                    animate={{ rotate: hoveredAction === `edit-${item.id}` ? [0, 10, 0] : 0 }}
                                    transition={{ duration: 0.3 }}
                                  >
                                    <Edit3 className="h-4 w-4 mr-2" />
                                  </motion.div>
                                  Edit
                                </Button>
                              </motion.div>
                            )}
                            
                            {/* Reject Button */}
                            <motion.div
                              onHoverStart={() => setHoveredAction(`reject-${item.id}`)}
                              onHoverEnd={() => setHoveredAction(null)}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleReject(item)}
                                className={cn(
                                  "rounded-xl border transition-all duration-300 group/reject",
                                  hoveredAction === `reject-${item.id}`
                                    ? "border-rose-500 bg-rose-500/10 text-rose-600"
                                    : "border-gray-200 text-gray-700 hover:bg-gray-100/80 hover:text-rose-600"
                                )}
                              >
                                <motion.div
                                  animate={{ rotate: hoveredAction === `reject-${item.id}` ? [0, -10, 0] : 0 }}
                                  transition={{ duration: 0.3 }}
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                </motion.div>
                                Reject
                              </Button>
                            </motion.div>
                            
                            {/* Approve Button */}
                            <motion.div
                              onHoverStart={() => setHoveredAction(`approve-${item.id}`)}
                              onHoverEnd={() => setHoveredAction(null)}
                            >
                              <Button
                                size="sm"
                                onClick={() => handleApprove(item)}
                                className={cn(
                                  "rounded-xl border transition-all duration-300 group/approve relative overflow-hidden",
                                  "bg-gradient-to-r from-[#5FFFC1] to-[#32FFA2] text-[#004737] font-bold",
                                  hoveredAction === `approve-${item.id}` && "scale-105"
                                )}
                              >
                                {/* Shine effect on hover */}
                                {hoveredAction === `approve-${item.id}` && (
                                  <motion.div
                                    initial={{ x: "-100%" }}
                                    animate={{ x: "100%" }}
                                    transition={{ duration: 0.5 }}
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                  />
                                )}
                                
                                <motion.div
                                  animate={{ 
                                    rotate: hoveredAction === `approve-${item.id}` ? [0, 360] : 0,
                                    scale: hoveredAction === `approve-${item.id}` ? 1.2 : 1
                                  }}
                                  transition={{ duration: 0.4 }}
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-2" />
                                </motion.div>
                                <span className="relative z-10">Approve</span>
                              </Button>
                            </motion.div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Empty State */}
            {filteredApprovals.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16"
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="h-24 w-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-lg"
                >
                  <Inbox className="h-12 w-12 text-gray-400" />
                </motion.div>
                <h3 className="font-bold text-2xl mb-3 bg-gradient-to-r from-gray-400 to-gray-600 bg-clip-text text-transparent">
                  {filter === "all" 
                    ? "No approvals yet" 
                    : `No ${filter} approvals`}
                </h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  {filter === "all" 
                    ? "AI-generated items will appear here for your review. Create some content to get started!" 
                    : `Try changing filters or create new content to see ${filter} approvals.`}
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>

      {/* Enhanced Edit Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-4xl bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-2xl">
          <DialogHeader>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Pencil className="h-5 w-5 text-white" />
                </div>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-[#004737] to-[#003e34] bg-clip-text text-transparent">
                  Edit {selectedItem?.item_type === "email" ? "Email Draft" : "Content"}
                </DialogTitle>
              </div>
              <DialogDescription className="text-gray-600">
                Make changes to the content below. Your edits will be saved immediately.
              </DialogDescription>
            </motion.div>
          </DialogHeader>
          
          {selectedItem?.item_type === "email" && selectedItem.original_subject && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-blue-500" />
                  <span className="font-medium text-blue-700">Subject:</span>
                  <span className="text-blue-600">Re: {selectedItem.original_subject}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-blue-500" />
                  <span className="font-medium text-blue-700">Recipient:</span>
                  <span className="text-blue-600">{selectedItem.original_sender}</span>
                </div>
              </div>
            </motion.div>
          )}
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="min-h-[400px] font-sans text-base border-gray-300 rounded-xl p-6 text-gray-800 resize-none focus:ring-2 focus:ring-[#5FFFC1]/50 focus:border-[#5FFFC1] transition-all duration-300"
              placeholder="Start editing your content here..."
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex justify-end gap-3 mt-6"
          >
            <Button 
              variant="outline" 
              onClick={() => setIsEditing(false)}
              className="rounded-xl border-gray-300 text-gray-700 hover:bg-gray-100/80 hover:text-gray-900 px-6 py-2"
            >
              Cancel
            </Button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSaveEdit} 
              disabled={isSaving}
              className="relative px-6 py-2 rounded-xl bg-gradient-to-r from-[#5FFFC1] to-[#32FFA2] text-[#004737] font-bold shadow-lg shadow-[#5FFFC1]/30 overflow-hidden group"
            >
              {/* Animated background */}
              <motion.div
                animate={{ 
                  x: ["-100%", "100%"],
                  opacity: [0, 0.5, 0]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              
              <span className="relative z-10 flex items-center gap-2">
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </span>
            </motion.button>
          </motion.div>
        </DialogContent>
      </Dialog>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
    </DashboardLayout>
  );
};

<<<<<<< HEAD
export default TwinActivity;
=======
export default Approvals;
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
