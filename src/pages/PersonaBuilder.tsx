import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, X, CheckCircle2, Brain, Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface PersonaTrait {
  name: string;
  value: number;
  description: string;
}

const PersonaBuilder = () => {
  const [step, setStep] = useState<"upload" | "analyzing" | "results">("upload");
  const [textInput, setTextInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const [traits, setTraits] = useState<PersonaTrait[]>([]);
  const [existingPersona, setExistingPersona] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  // Load existing persona
  useEffect(() => {
    if (!user) return;

    const loadPersona = async () => {
      const { data: persona } = await supabase
        .from("persona_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (persona && persona.analysis_complete) {
        setExistingPersona(persona);
        setTraits([
          { name: "Tone", value: persona.tone_level, description: getToneDescription(persona.tone_level) },
          { name: "Formality", value: persona.formality_score, description: getFormalityDescription(persona.formality_score) },
          { name: "Risk Tolerance", value: persona.risk_tolerance, description: getRiskDescription(persona.risk_tolerance) },
          { name: "Positivity", value: persona.positivity, description: getPositivityDescription(persona.positivity) },
        ]);
        setStep("results");
      }
    };

    loadPersona();
  }, [user]);

  const getToneDescription = (value: number) => 
    value > 70 ? "Very warm and friendly" : value > 50 ? "Friendly and approachable" : value > 30 ? "Balanced and neutral" : "Direct and concise";
  
  const getFormalityDescription = (value: number) =>
    value > 70 ? "Very professional and formal" : value > 50 ? "Professional with casual elements" : value > 30 ? "Semi-formal" : "Casual and relaxed";
  
  const getRiskDescription = (value: number) =>
    value > 70 ? "Bold and adventurous" : value > 50 ? "Open to calculated risks" : value > 30 ? "Moderate, balanced approach" : "Cautious and conservative";
  
  const getPositivityDescription = (value: number) =>
    value > 70 ? "Very optimistic" : value > 50 ? "Positive outlook" : value > 30 ? "Realistic and balanced" : "Pragmatic and critical";

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = Array.from(e.target.files || []);
    setFiles(prev => [...prev, ...uploadedFiles]);
  }, []);

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (!textInput && files.length === 0) {
      toast({
        title: "No content provided",
        description: "Please upload files or paste text to analyze.",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "Not authenticated",
        description: "Please sign in to continue.",
        variant: "destructive",
      });
      return;
    }

    setStep("analyzing");
    setProgress(0);

    // Simulate progress while analyzing
    const progressInterval = setInterval(() => {
      setProgress(prev => Math.min(prev + 5, 90));
    }, 200);

    try {
      // Collect all text samples
      const textSamples: string[] = [];
      
      if (textInput) {
        textSamples.push(textInput);
      }

      // Read file contents
      for (const file of files) {
        const text = await file.text();
        textSamples.push(text);
      }

      // Call the analyze-persona function
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-persona`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ textSamples }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Analysis failed");
      }

      const { persona } = await response.json();

      // Update database
      const { error: updateError } = await supabase
        .from("persona_profiles")
        .update({
          tone_level: persona.tone_level,
          formality_score: persona.formality_score,
          risk_tolerance: persona.risk_tolerance,
          positivity: persona.positivity,
          writing_rhythm: persona.writing_rhythm,
          decision_style: persona.decision_style,
          sample_texts: textSamples,
          analysis_complete: true,
        })
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      setProgress(100);
      setTraits([
        { name: "Tone", value: persona.tone_level, description: getToneDescription(persona.tone_level) },
        { name: "Formality", value: persona.formality_score, description: getFormalityDescription(persona.formality_score) },
        { name: "Risk Tolerance", value: persona.risk_tolerance, description: getRiskDescription(persona.risk_tolerance) },
        { name: "Positivity", value: persona.positivity, description: getPositivityDescription(persona.positivity) },
      ]);
      
      setTimeout(() => setStep("results"), 500);

    } catch (error) {
      clearInterval(progressInterval);
      console.error("Analysis error:", error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
      setStep("upload");
      setProgress(0);
    }
  };

  const handleFinish = () => {
    toast({
      title: "Persona Created!",
      description: "Your digital twin is now ready to assist you.",
    });
    navigate("/dashboard");
  };

  const handleReanalyze = () => {
    setStep("upload");
    setProgress(0);
    setTextInput("");
    setFiles([]);
  };

  return (
    <DashboardLayout>
<<<<<<< HEAD
<div className="max-w-3xl mx-auto px-2 sm:px-0">
=======
      <div className="max-w-3xl mx-auto">
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#004737] to-[#5FFFC1] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Brain className="h-8 w-8 text-white" />
          </div>
<<<<<<< HEAD
<h1 className="font-display text-2xl sm:text-3xl font-bold mb-2 text-[#004737]">
            
          </h1>
=======
          <h1 className="font-display text-3xl font-bold mb-2 text-[#004737]">Persona Builder</h1>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
          <p className="text-gray-700">
            {existingPersona 
              ? "Your persona profile has been created. Add more samples to improve accuracy."
              : "Upload your writing samples to train your digital twin on your unique communication style."}
          </p>
        </motion.div>

        {/* Progress Steps */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
<<<<<<< HEAD
         className="flex items-center justify-center gap-2 sm:gap-4 mb-8 flex-wrap">
=======
          className="flex items-center justify-center gap-4 mb-8"
        >
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
          {["Upload", "Analyze", "Results"].map((label, index) => {
            const stepIndex = index;
            const currentIndex = step === "upload" ? 0 : step === "analyzing" ? 1 : 2;
            const isActive = stepIndex === currentIndex;
            const isComplete = stepIndex < currentIndex;

            return (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  isComplete ? "bg-[#5FFFC1] text-[#004737]" :
                  isActive ? "bg-[#5FFFC1]/20 text-[#004737] border-2 border-[#5FFFC1]" :
                  "bg-gray-200 text-gray-500"
                }`}>
                  {isComplete ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                </div>
                <span className={`text-sm font-medium ${isActive || isComplete ? "text-[#004737]" : "text-gray-500"}`}>
                  {label}
                </span>
                {index < 2 && <div className="w-12 h-px bg-gray-200 mx-2" />}
              </div>
            );
          })}
        </motion.div>

        {/* Upload Step */}
        {step === "upload" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* File Upload */}
            <div className="bg-white/80 backdrop-blur-sm border border-gray-200 p-6 rounded-2xl shadow-md">
              <h3 className="font-semibold mb-4 text-[#004737]">Upload Files</h3>
<<<<<<< HEAD
<label className="flex flex-col items-center justify-center p-4 sm:p-8 border-2 ...">
=======
              <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-xl hover:border-[#5FFFC1] transition-colors cursor-pointer">
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                <Upload className="h-10 w-10 text-gray-500 mb-3" />
                <span className="text-sm font-medium text-[#004737]">Drop files here or click to upload</span>
                <span className="text-xs text-gray-600 mt-1">
                  Supports .txt files
                </span>
                <input
                  type="file"
                  multiple
                  accept=".txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-100/80 rounded-xl">
                      <FileText className="h-5 w-5 text-[#5FFFC1]" />
                      <span className="flex-1 text-sm truncate text-[#004737]">{file.name}</span>
                      <button
                        onClick={() => removeFile(index)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        <X className="h-4 w-4 text-gray-700" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Text Input */}
            <div className="bg-white/80 backdrop-blur-sm border border-gray-200 p-6 rounded-2xl shadow-md">
              <h3 className="font-semibold mb-4 text-[#004737]">Or Paste Text</h3>
              <Textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Paste emails, messages, or any text that represents your communication style..."
                className="min-h-[200px] resize-none border-gray-300 text-gray-800 placeholder:text-gray-500"
              />
              <p className="text-xs text-gray-600 mt-2">
                {textInput.length} characters • The more content you provide, the more accurate your twin will be.
              </p>
            </div>

            <Button
              onClick={handleAnalyze}
              size="lg"
              className="w-full bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
              disabled={!textInput && files.length === 0}
            >
              Analyze My Style
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        )}

        {/* Analyzing Step */}
        {step === "analyzing" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/80 backdrop-blur-sm border border-gray-200 p-8 rounded-2xl text-center shadow-md"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#004737] to-[#5FFFC1] flex items-center justify-center mx-auto mb-6 shadow-lg animate-pulse">
              <Sparkles className="h-10 w-10 text-white" />
            </div>
            <h3 className="font-display text-xl font-semibold mb-2 text-[#004737]">Analyzing Your Style</h3>
            <p className="text-gray-700 mb-6">
              Our AI is learning your unique communication patterns...
            </p>
            <Progress value={progress} className="h-2 mb-4" />
            <p className="text-sm text-gray-600">{progress}% complete</p>
          </motion.div>
        )}

        {/* Results Step */}
        {step === "results" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white/80 backdrop-blur-sm border border-gray-200 p-6 rounded-2xl shadow-md">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#5FFFC1]/20 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-[#5FFFC1]" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#004737]">
                    {existingPersona ? "Persona Profile" : "Analysis Complete!"}
                  </h3>
                  <p className="text-sm text-gray-700">
                    {existingPersona ? "Your digital twin's personality" : "Your persona profile has been created"}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {traits.map((trait, index) => (
                  <motion.div
                    key={trait.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#004737]">{trait.name}</span>
                      <span className="text-sm text-gray-600">{trait.description}</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${trait.value}%` }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="h-full bg-gradient-to-r from-[#004737] to-[#5FFFC1] rounded-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

<<<<<<< HEAD
<div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
=======
            <div className="flex gap-4">
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
              <Button
  size="lg"
  className="flex-1 bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold"
  onClick={handleReanalyze}
>
  {existingPersona ? "Update Persona" : "Add More Samples"}
</Button>
              <Button
                size="lg"
                className="flex-1 bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
                onClick={handleFinish}
              >
                {existingPersona ? "Go to Dashboard" : "Complete Setup"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PersonaBuilder;