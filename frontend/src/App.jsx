import { useCallback, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import UploadArea from "./components/UploadArea.jsx";
import ProcessingState from "./components/ProcessingState.jsx";
import Summary from "./components/Summary.jsx";
import Flowchart from "./components/Flowchart.jsx";
import { uploadNote } from "./services/api.js";

export default function App() {
  const [theme, setTheme] = useState(() => {
    return document.documentElement.getAttribute("data-theme") || "light";
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("noteflow-theme", next);
      } catch (e) {}
      return next;
    });
  }, []);

notes state  const [file, setFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const [selectedNote, setSelectedNote] = useState(null);
history state  const resultsRef = useRef(null);

  function handleFileSelect(selected) {
    setUploadError("");
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Please upload a PDF file.");
      return;
    }
    setFile(selected);
  }

  function handleFileClear() {
    setFile(null);
    setUploadError("");
  }

  async function handleGenerate() {
    if (!file) {
      setUploadError("Please select a PDF first.");
      return;
    }
    setUploadError("");
    setIsProcessing(true);
    setSelectedNote(null);

    try {
      const result = await uploadNote(file);
      setSelectedNote({
        id: result.noteId || result.id || result._id,
        filename: file.name,
        summary: result.summary,
        flowchart: result.flowchart,
        status: "completed",
      });
      setFile(null);
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setUploadError(err.message || "We couldn't process this PDF. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="app-shell">
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <div className="app-body">
        <main className="main-content">
          <div className="hero">
            <div className="hero-badge">
              <span className="badge-sparkle">✨</span> Powered by Gemini AI
            </div>
            <h1>
              Turn your PDF into a <span className="marker-underline">clear study guide</span>
            </h1>
            <p>Upload your notes to automatically generate structured summaries and interactive visual flowcharts.</p>
          </div>

          <UploadArea
            file={file}
            onFileSelect={handleFileSelect}
            onFileClear={handleFileClear}
            onGenerate={handleGenerate}
            isProcessing={isProcessing}
            error={uploadError}
          />

          {isProcessing && <ProcessingState />}

          {!isProcessing && selectedNote && (
            <div className="results" ref={resultsRef}>
              <Summary summary={selectedNote.summary} />
              <Flowchart flowchart={selectedNote.flowchart} />
            </div>
          )}


        </main>
      </div>


    </div>
  );
}
