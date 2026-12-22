import { AppLayout } from '@/components/AppLayout';
// src/pages/UploadPage.jsx
import { useState, useEffect, useRef } from "react";
import api, { apiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadCloud, Volume2, VolumeX } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import useStore from "@/store/useStore"; // <-- Import store for language

// --- Web Speech API Setup (Synthesis - TTS) ---
const synth = window.speechSynthesis;
// ---------------------------------------------

// Helper to get full language code (needed for TTS)
const getLangCode = (lang) => {
    switch (lang) {
        case 'hi': return 'hi-IN';
        case 'mr': return 'mr-IN';
        default: return 'en-IN';
    }
};


export function UploadPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [analysisResult, setAnalysisResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef(null);
  const { preferredLanguage } = useStore(); // <-- Get language from store

  // --- Cleanup Effect for Speech Synthesis ---
  useEffect(() => {
    return () => {
      if (synth) {
        synth.cancel();
      }
    };
  }, []);
  // ------------------------------------------

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.size > 10 * 1024 * 1024) {
      setSelectedFile(null);
      setStatusMessage('File is too large. Please choose a file up to 10 MB.');
      event.target.value = '';
      return;
    }
    setSelectedFile(file || null);
    setStatusMessage("");
    setAnalysisResult("");
    synth?.cancel();
    setIsSpeaking(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setStatusMessage("Please select a file first.");
      return;
    }
    const formData = new FormData();
    formData.append("document", selectedFile);
    formData.append("language", preferredLanguage);
    try {
      setIsLoading(true);
      setStatusMessage("Uploading and analyzing... this may take a moment.");
      synth?.cancel();
      setIsSpeaking(false);
      const res = await api.post("/upload/document", formData);
      setAnalysisResult(res.data.analysis);
      setStatusMessage("Analysis Complete!");
    } catch (error) {
      console.error("Error uploading file:", error);
      setStatusMessage(`Analysis failed: ${apiError(error, "Please try again.")}`);
    } finally {
      setIsLoading(false);
    }
  };

  // --- UPDATED Function to Toggle Read Aloud with Emoji Removal & Language ---
  const handleReadAloud = (textToRead) => {
    if (!synth) {
      alert("Sorry, your browser doesn't support text-to-speech.");
      return;
    }

    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    // Clean the text - Remove Emojis and Markdown
    const cleanedText = textToRead
      .replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '') // Remove emojis
      .replace(/(\*\*|##|\*|---|\|)/g, "") // Remove Markdown syntax
      .replace(/[,.;:]$/gm, '') // Remove trailing punctuation on lines
      .replace(/(\r\n|\n|\r)/gm, " ") // Replace newlines with spaces
      .trim(); // Remove leading/trailing whitespace

    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = getLangCode(preferredLanguage); // <-- Use selected language
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    utteranceRef.current = utterance;

    synth.speak(utterance);
    setIsSpeaking(true);
  };
  // -------------------------------------------------------------

  return (
    <AppLayout pageTitle="Document Analyzer">
         {/* ----------------------------- */}
        <main className="flex-1 p-4 lg:p-6 space-y-6">
          {/* Upload Section */}
          <div className="flex flex-col items-center gap-2 text-center">
             <UploadCloud className="w-12 h-12 text-muted-foreground" />
            <h3 className="text-2xl font-bold tracking-tight">Upload Your Legal Document</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Upload a PDF, DOCX, JPG, or PNG up to 10 MB. Our AI will summarize it.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-2 mt-4">
                <input
                    type="file"
                    aria-label="Choose a document to analyze"
                    disabled={isLoading}
                    onChange={handleFileChange}
                    accept=".pdf,.docx,image/jpeg,image/png"
                    className="text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
                <Button onClick={handleUpload} disabled={!selectedFile || isLoading}>
                    {isLoading ? "Analyzing..." : "Analyze Document"}
                </Button>
            </div>
            {statusMessage && <p role="status" className="mt-2 text-sm font-medium">{statusMessage}</p>}
          </div>

          {/* Analysis Result Section */}
          {analysisResult && (
            <Card className="relative group">
              <CardHeader>
                <CardTitle>AI Analysis Result</CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{analysisResult}</ReactMarkdown>
              </CardContent>
              {/* Read Aloud Button */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 h-6 w-6"
                onClick={() => handleReadAloud(analysisResult)}
                title={isSpeaking ? "Stop reading" : "Read analysis aloud"}
              >
                {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </Card>
          )}
        </main>
    </AppLayout>
  );
}