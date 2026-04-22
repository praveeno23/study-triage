"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  Star,
  Play,
  Plus,
  ArrowRight,
  CheckCircle2,
  X,
} from "lucide-react";
import {
  calculatePriority,
  sortChaptersByPriority,
  Chapter,
} from "@/lib/utils";

type AppState = "wizard_step1" | "wizard_step2" | "dashboard" | "focus";

export default function StudyTriageApp() {
  // --- STATE ---
  const [appState, setAppState] = useState<AppState>("wizard_step1");

  // Setup State
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [availableHours, setAvailableHours] = useState<number>(0);

  // Chapter State
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [newChapter, setNewChapter] = useState<Partial<Chapter>>({
    title: "", // <-- Add this empty string
    weightage: 5,
    confidence: 3,
    time: 2,
  });

  // Focus Mode State
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // --- HANDLERS ---
  const handleAddChapter = () => {
    if (!newChapter.title || !newChapter.time) return;

    const priorityScore = calculatePriority(
      newChapter.weightage as number,
      newChapter.confidence as number,
      newChapter.time as number,
    );

    const chapter: Chapter = {
      id: crypto.randomUUID(),
      title: newChapter.title,
      weightage: newChapter.weightage as number,
      confidence: newChapter.confidence as number,
      time: newChapter.time as number,
      priorityScore,
    };

    setChapters((prev) => [...prev, chapter]);
    setNewChapter({ title: "", weightage: 5, confidence: 3, time: 2 });
  };

  const startFocusMode = (timeInHours: number) => {
    setTimeLeft(timeInHours * 3600); // Convert hours to seconds
    setAppState("focus");
    setIsTimerRunning(true);
  };

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft]);

  // --- COMPUTED DATA ---
  const sortedChapters = sortChaptersByPriority(chapters);
  const totalNeededHours = chapters.reduce((acc, curr) => acc + curr.time, 0);
  const topChapter = sortedChapters[0];
  const queueChapters = sortedChapters.slice(1);

  // Format time for Focus Mode
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Timer SVG logic
  const timerRadius = 120;
  const timerCircumference = 2 * Math.PI * timerRadius;
  const timerProgress = topChapter
    ? ((topChapter.time * 3600 - timeLeft) / (topChapter.time * 3600)) *
      timerCircumference
    : 0;

  // --- VIEWS ---
  return (
    <div className="min-h-screen bg-[#F8FAF9] text-gray-800 font-sans selection:bg-[#86A397] selection:text-white pb-20">
      {/* WIZARD STEP 1 */}
      {appState === "wizard_step1" && (
        <div className="max-w-md mx-auto pt-32 px-6 fade-in">
          <div className="bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h1 className="text-2xl font-light text-[#9BA9B4] mb-8 text-center">
              Set Your Intention
            </h1>

            <div className="space-y-6">
              <div>
                <label className="block text-sm text-[#86A397] mb-2">
                  What are you studying?
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-3 bg-[#F8FAF9] rounded-xl border-none focus:ring-2 focus:ring-[#86A397] outline-none transition-all"
                    placeholder="e.g. Neuroscience 101"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm text-[#86A397] mb-2">
                    Exam Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      className="w-full pl-10 pr-4 py-3 bg-[#F8FAF9] rounded-xl border-none focus:ring-2 focus:ring-[#86A397] outline-none transition-all"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-[#86A397] mb-2">
                    Available Hrs
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      className="w-full pl-10 pr-4 py-3 bg-[#F8FAF9] rounded-xl border-none focus:ring-2 focus:ring-[#86A397] outline-none transition-all"
                      value={availableHours || ""}
                      onChange={(e) =>
                        setAvailableHours(Number(e.target.value))
                      }
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => setAppState("wizard_step2")}
                disabled={!subject || !examDate || !availableHours}
                className="w-full mt-4 bg-[#86A397] hover:bg-[#728d82] text-white py-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WIZARD STEP 2 */}
      {appState === "wizard_step2" && (
        <div className="max-w-2xl mx-auto pt-20 px-6 fade-in">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-3xl font-light text-[#9BA9B4]">{subject}</h1>
              <p className="text-[#86A397]">
                Let's break it down into chapters.
              </p>
            </div>
            {chapters.length > 0 && (
              <button
                onClick={() => setAppState("dashboard")}
                className="text-[#86A397] hover:text-[#9BA9B4] flex items-center gap-2 transition-colors"
              >
                Generate Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-full">
                <input
                  type="text"
                  placeholder="Chapter Title"
                  className="w-full px-4 py-3 bg-[#F8FAF9] rounded-xl border-none focus:ring-2 focus:ring-[#86A397] outline-none"
                  value={newChapter.title}
                  onChange={(e) =>
                    setNewChapter({ ...newChapter, title: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm text-[#9BA9B4] mb-3 flex justify-between">
                  <span>Weightage (Importance)</span>
                  <span>{newChapter.weightage}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  className="w-full accent-[#86A397]"
                  value={newChapter.weightage}
                  onChange={(e) =>
                    setNewChapter({
                      ...newChapter,
                      weightage: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <label className="block text-sm text-[#9BA9B4] mb-3 flex justify-between">
                  <span>Confidence Level</span>
                  <span>{newChapter.confidence}/5</span>
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 cursor-pointer transition-colors ${
                        (newChapter.confidence || 0) >= star
                          ? "fill-[#9BA9B4] text-[#9BA9B4]"
                          : "text-gray-200"
                      }`}
                      onClick={() =>
                        setNewChapter({ ...newChapter, confidence: star })
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="col-span-full flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm text-[#9BA9B4] mb-2">
                    Est. Time (Hours)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    className="w-full px-4 py-3 bg-[#F8FAF9] rounded-xl border-none focus:ring-2 focus:ring-[#86A397] outline-none"
                    value={newChapter.time}
                    onChange={(e) =>
                      setNewChapter({
                        ...newChapter,
                        time: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <button
                  onClick={handleAddChapter}
                  className="mt-7 px-8 bg-[#F8FAF9] hover:bg-[#eaf1ee] text-[#86A397] rounded-xl flex items-center gap-2 transition-colors border border-[#86A397]/20"
                >
                  <Plus className="w-5 h-5" /> Add
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {chapters.map((chap) => (
              <div
                key={chap.id}
                className="bg-white px-6 py-4 rounded-xl flex justify-between items-center text-sm shadow-[0_2px_10px_rgb(0,0,0,0.02)]"
              >
                <span className="font-medium text-gray-700">{chap.title}</span>
                <div className="flex gap-6 text-[#9BA9B4]">
                  <span>W: {chap.weightage}</span>
                  <span>C: {chap.confidence}</span>
                  <span>{chap.time}h</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DASHBOARD */}
      {appState === "dashboard" && (
        <div className="max-w-4xl mx-auto pt-16 px-6 fade-in">
          {/* Time Audit Bar */}
          <div className="mb-12">
            <div className="flex justify-between text-sm mb-2 text-[#9BA9B4]">
              <span>
                Time Needed:{" "}
                <strong className="text-[#86A397]">{totalNeededHours}h</strong>
              </span>
              <span>
                Available:{" "}
                <strong className="text-[#86A397]">{availableHours}h</strong>
              </span>
            </div>
            <div className="h-3 bg-white rounded-full overflow-hidden shadow-inner">
              <div
                className="h-full bg-[#86A397] rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${Math.min((totalNeededHours / availableHours) * 100, 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Main Content Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Focus Card (Top Priority) */}
            <div className="lg:col-span-3">
              <h2 className="text-sm uppercase tracking-widest text-[#9BA9B4] mb-4">
                Current Focus
              </h2>
              {topChapter ? (
                <div className="bg-white rounded-2xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] flex flex-col justify-center min-h-[320px] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#F8FAF9] rounded-bl-[100px] -z-0" />

                  <div className="relative z-10">
                    <span className="inline-block px-3 py-1 bg-[#F8FAF9] text-[#86A397] text-xs font-semibold rounded-full mb-6">
                      Priority Score: {topChapter.priorityScore?.toFixed(2)}
                    </span>
                    <h3 className="text-3xl font-light text-gray-800 mb-4">
                      {topChapter.title}
                    </h3>
                    <p className="text-[#9BA9B4] mb-10 flex gap-4">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" /> {topChapter.time} Hours
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-4 h-4" /> Confidence{" "}
                        {topChapter.confidence}/5
                      </span>
                    </p>

                    <button
                      onClick={() => startFocusMode(topChapter.time)}
                      className="bg-[#9BA9B4] hover:bg-[#8393a0] text-white px-8 py-4 rounded-xl flex items-center gap-3 transition-colors shadow-sm inline-flex w-max"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      Start Studying
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center p-10 text-[#9BA9B4]">
                  No chapters added.
                </div>
              )}
            </div>

            {/* Queue List */}
            <div className="lg:col-span-2">
              <h2 className="text-sm uppercase tracking-widest text-[#9BA9B4] mb-4 flex justify-between">
                <span>The Queue</span>
                <span>{queueChapters.length} Remaining</span>
              </h2>
              <div className="space-y-3">
                {queueChapters.map((chap, index) => (
                  <div
                    key={chap.id}
                    className="bg-white p-4 rounded-2xl flex items-center gap-4 shadow-[0_2px_10px_rgb(0,0,0,0.02)] transition-transform hover:-translate-y-1"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#F8FAF9] text-[#9BA9B4] flex items-center justify-center text-xs font-medium">
                      #{index + 2}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-700">
                        {chap.title}
                      </h4>
                      <div className="text-xs text-[#86A397] mt-1">
                        {chap.time}h required
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOCUS MODE */}
      {appState === "focus" && topChapter && (
        <div className="fixed inset-0 bg-[#F8FAF9] z-50 flex flex-col items-center justify-center p-6">
          <button
            onClick={() => setAppState("dashboard")}
            className="absolute top-8 right-8 text-[#9BA9B4] hover:text-gray-600 transition-colors"
          >
            <X className="w-8 h-8" />
          </button>

          <div className="text-center mb-12">
            <h2 className="text-xl font-light text-[#86A397] mb-2">
              Deep Work
            </h2>
            <h1 className="text-4xl text-gray-800">{topChapter.title}</h1>
          </div>

          {/* SVG Progress Timer */}
          <div className="relative w-[300px] h-[300px] flex items-center justify-center mb-12">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90">
              {/* Background Circle */}
              <circle
                cx="150"
                cy="150"
                r={timerRadius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="8"
              />
              {/* Progress Circle */}
              <circle
                cx="150"
                cy="150"
                r={timerRadius}
                fill="none"
                stroke="#86A397"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={timerCircumference}
                strokeDashoffset={timerCircumference - timerProgress}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="text-5xl font-light text-gray-700 font-mono tracking-tight">
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex gap-4 mb-16">
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="w-16 h-16 rounded-full bg-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] flex items-center justify-center text-[#9BA9B4] hover:text-[#86A397] transition-colors"
            >
              {isTimerRunning ? (
                <X className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 fill-current" />
              )}
            </button>
            <button
              onClick={() => {
                setChapters(chapters.filter((c) => c.id !== topChapter.id));
                setAppState("dashboard");
              }}
              className="w-16 h-16 rounded-full bg-[#86A397] shadow-md flex items-center justify-center text-white hover:bg-[#728d82] transition-colors"
              title="Mark as Complete"
            >
              <CheckCircle2 className="w-6 h-6" />
            </button>
          </div>

          {/* Distraction Dump */}
          <div className="w-full max-w-lg">
            <label className="block text-xs uppercase tracking-widest text-[#9BA9B4] mb-3 text-center">
              Distraction Dump
            </label>
            <textarea
              placeholder="Got a random thought? Dump it here and get back to work..."
              className="w-full bg-white p-4 rounded-2xl border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] resize-none h-32 focus:ring-2 focus:ring-[#86A397] outline-none text-sm text-gray-600 transition-all"
            />
          </div>
        </div>
      )}
    </div>
  );
}
