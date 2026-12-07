import React, { useEffect, useRef, useState } from "react";
import maleVideo from "../assets/videos/male-ai.mp4"
import femaleVideo from "../assets/videos/female-ai.mp4"
import Timer from "./Timer";
import { motion } from "motion/react"
import { FaMicrophone, FaMicrophoneLinesSlash } from "react-icons/fa6";
import axios from "axios";
import { serverUrl } from "../utils/api.js";
import { BsArrowLeft } from "react-icons/bs";

const Step2Interview = ({ interviewData, onFinish }) => {
  const interviewId = interviewData?.interviewId;
  const questions = Array.isArray(interviewData?.questions) ? interviewData.questions : [];
  const userName = interviewData?.userName;
  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [interimTranscript, setInterimTranscript] = useState("");

  const [isMicOn, setIsMicOn] = useState(true)
  const recognitionRef = useRef(null);
  const [isAIPlaying, setIsAIPlaying] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 60);

  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");

  const videoRef = useRef(null);
  const autoSubmitRef = useRef(false);
  const submitAnswerRef = useRef(null);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      console.error("Speech Synthesis is not supported in this browser.");
      return;
    }

    const loadVoice = () => {
      const voices = window.speechSynthesis.getVoices();

      if (!voices.length) return;

      const femaleVoice = voices.find((v) =>
        /zira|samantha|female/i.test(v.name)
      );

      const maleVoice = voices.find((v) =>
        /david|mark|male/i.test(v.name)
      );

      const voice = femaleVoice || maleVoice || voices[0];

      setSelectedVoice(voice);
      setVoiceGender(femaleVoice ? "female" : maleVoice ? "male" : "female");
    };

    loadVoice();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoice);

    return () => {
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        loadVoice
      );
    };
  }, []);


  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;

  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window)) {
        console.error("Speech synthesis is not supported.");
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.rate = 0.92;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      utterance.onstart = () => {
        setIsAIPlaying(true);
        stopMic()
        videoRef.current?.play().catch(() => { });
      };

      utterance.onend = () => {
        videoRef.current?.pause();

        if (videoRef.current) {
          videoRef.current.currentTime = 0;
        }

        setIsAIPlaying(false);
        setSubtitle("");
        resolve();

        if (isMicOn) {
          startMic();
        }
      };

      utterance.onerror = (event) => {
        console.error("Speech error:", event.error);
        videoRef.current?.pause();
        setIsAIPlaying(false);
        setSubtitle("");
        resolve();
      };

      setSubtitle(text);
      window.speechSynthesis.speak(utterance);
    });
  };

  useEffect(() => {
    if (!selectedVoice) return;

    let cancelled = false;

    const runInterview = async () => {
      if (isIntroPhase) {
        await speakText(
          `Hi ${userName}, it's great to meet you today. I hope you're feeling confident and ready.`
        );

        if (cancelled) return;

        await speakText(
          "I'll ask you a few questions. Just answer naturally and take your time. Let's begin."
        );

        if (!cancelled) {
          setIsIntroPhase(false);
        }
      } else if (currentQuestion) {
        await new Promise((resolve) => setTimeout(resolve, 800));

        if (cancelled) return;

        if (currentIndex === questions.length - 1) {
          await speakText("Alright, this one might be a bit more challenging.");
        }

        if (isMicOn) {
          startMic();
        }

        if (!cancelled) {
          await speakText(currentQuestion.question);
        }
      }
    };

    runInterview();

    return () => {
      cancelled = true;
    };
  }, [selectedVoice, isIntroPhase, currentIndex]);

  useEffect(() => {
    if (isIntroPhase || !currentQuestion || isAIPlaying) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0;
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [isIntroPhase, currentQuestion, currentIndex, isAIPlaying])

 useEffect(() => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.error("Speech Recognition is not supported.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-IN"; // Indian English accent
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 5;

  recognition.onresult = (event) => {
    let finalTranscript = "";
    let currentInterim = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];

      // Multiple recognition alternatives
      let transcript = result[0].transcript;

      if (result.length > 1) {
        const alternatives = Array.from(result).map(
          (item) => item.transcript
        );

        // Prefer the alternative containing known technical terms
        const technicalWords = [
          "react", "javascript", "node.js", "mongodb",
          "express", "api", "frontend", "backend",
          "database", "html", "css", "redux"
        ];

        const bestMatch = alternatives
          .map((text) => ({
            text,
            score: technicalWords.filter((word) =>
              text.toLowerCase().includes(word)
            ).length
          }))
          .sort((a, b) => b.score - a.score)[0];

        if (bestMatch?.score > 0) {
          transcript = bestMatch.text;
        }
      }

      if (result.isFinal) {
        finalTranscript += transcript + " ";
      } else {
        currentInterim += transcript;
      }
    }

    if (finalTranscript.trim()) {
      setAnswer((prev) =>
        (prev + " " + finalTranscript).trim()
      );
    }

    setInterimTranscript(currentInterim);
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
  };

  recognitionRef.current = recognition;

  return () => {
    recognition.stop();
  };
}, []);
  function startMic() {
    if (recognitionRef.current && !isAIPlaying) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        if (error.name !== "InvalidStateError") {
          console.error("Speech recognition could not start:", error);
        }
      }
    }
  }

  function stopMic() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        if (error.name !== "InvalidStateError") {
          console.error("Speech recognition could not stop:", error);
        }
      }
    }
  }

  const toggleMic = () => {
    if (isMicOn) {
      stopMic();
    } else {
      startMic();
    }
    setIsMicOn(!isMicOn)
  }

  const submitAnswer = async () => {
    if (isSubmitting || !interviewId || !currentQuestion) return;
    stopMic()
    setRequestError("");
    setIsSubmitting(true)
    try {
      const result = await axios.post(serverUrl + "/api/interview/submit-answer", {
        interviewId,
        questionIndex: currentIndex,
        answer: (answer + " " + interimTranscript).trim(),
        timeToken: currentQuestion.timeLimit - timeLeft,
      }, { withCredentials: true }
      )
      setFeedback(result.data.feedback)
      speakText(result.data.feedback)
    } catch (error) {
      console.log(error)
      setRequestError(error.response?.data?.message || "Failed to submit your answer. Please try again.");
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNext = async () => {
    if (isFinishing) return;
    setAnswer("");
    setFeedback("")
    setInterimTranscript("");

    if (currentIndex + 1 >= questions.length) {
      await finishInterview();
      return;
    }

    await speakText("Alright, let's move to the next question.");
    const nextIndex = currentIndex + 1;
    setTimeLeft(questions[nextIndex].timeLimit || 60);
    autoSubmitRef.current = false;
    setCurrentIndex(nextIndex);
    setTimeout(() => {
      if (isMicOn) startMic();
    }, 500)

  }


  const finishInterview = async () => {
    stopMic()
    setIsMicOn(false)
    setRequestError("");
    setIsFinishing(true);
    try {
      const result = await axios.post(serverUrl + "/api/interview/finish", { interviewId }, { withCredentials: true })
      onFinish(result.data)
    } catch (error) {
      console.log(error)
      setRequestError(error.response?.data?.message || "Failed to finish the interview. Please try again.");
    } finally {
      setIsFinishing(false);
    }
  }

  useEffect(() => {
    submitAnswerRef.current = submitAnswer;
  });

  useEffect(() => {
    if (
      !isIntroPhase &&
      currentQuestion &&
      timeLeft === 0 &&
      !isSubmitting &&
      !feedback &&
      !autoSubmitRef.current
    ) {
      autoSubmitRef.current = true;
      submitAnswerRef.current?.();
    }
  }, [timeLeft, isIntroPhase, currentQuestion, isSubmitting, feedback]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current.abort();
      }

      window.speechSynthesis.cancel();
    };
  }, [])
  return (
    <div className="min-h-screen bg-linear-to-br from-emerald via-white to-teal-100 flex item-center justify-center p-4 sm:p-6">
      <div className=" w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden">
        {/* video section */}
        <div className="w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200">
          <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-xl">

            <video src={videoSource}
              key={videoSource}
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              className="w-full h-auto object-cover"
            />
          </div>
          {/* subtitle pending */}
          {subtitle && (
            <div className="w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm">
              <p className="text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed">{subtitle}</p>
            </div>
          )}
          {/* timer Area */}
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">
                Interview Status
              </span>
              {isAIPlaying &&
                <span className="text-sm font-semibold text-emerald-600">AI Speaking</span>
              }
            </div>
            <div className="hr-px bg-gray-200"></div>
            <div className="flex justify-center">
              <Timer timerLeft={timeLeft} totalTime={currentQuestion?.timeLimit} />
            </div>
            <div className="hr-px bg-gray-200"></div>
            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <span className="text-2xl font-bold text-emeral-600">{currentIndex + 1}</span>
                <span className="text-xs text-gray-400">Current Question</span>
              </div>
              <div>
                <span className="text-2xl font-bold text-emeral-600">{questions.length}</span>
                <span className="text-xs text-gray-400">Total Question</span>
              </div>
            </div>
          </div>
        </div>

        {/* text section */}
        <div className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative">
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-600 mb-6">AI Smart Interview</h2>
          {!isIntroPhase && (<div className="relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-xs sm:text-sm text-gray-400 mb-2"> {currentIndex + 1} of {questions.length} </p>
            <div className="text-base sm:text-lg font-semibold text-gray-800 leading-relaxed">
              {currentQuestion?.question}
            </div>
          </div>)}
          {isMicOn && !isAIPlaying && !isIntroPhase && (
            <div className="flex items-center gap-2 mb-3 text-sm text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
              Listening... Speak your answer
            </div>
          )}
          <textarea
            onChange={(e) => {
              setAnswer(e.target.value);
              setInterimTranscript("");
            }}
            value={
              answer +
              (interimTranscript ? " " + interimTranscript : "")
            }
            disabled={isIntroPhase || isSubmitting || isFinishing}
            placeholder="🎤 Start speaking... Your answer will appear here instantly."
            className="flex-1 min-h-[250px] bg-white p-4 sm:p-6 rounded-2xl
  resize-none outline-none border-2 border-gray-200
  focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
  transition text-gray-800 text-base leading-7 shadow-sm"
          />
          {requestError && (
            <p role="alert" className="mt-3 text-sm text-red-600">{requestError}</p>
          )}
          {!feedback ? (<div>
            <div className="flex items-center gap-5 mt-6">
              <motion.button
                onClick={toggleMic}
                disabled={isIntroPhase || isSubmitting || isFinishing}
                whileTap={{ scale: 0.9 }}
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center
              justify-center rounded-full bg-black text-white shadow-lg"
              >
                {isMicOn ? <FaMicrophone size={20} /> : <FaMicrophoneLinesSlash />}
              </motion.button>

              <motion.button
                onClick={submitAnswer}
                disabled={isIntroPhase || isSubmitting || isFinishing}
                whileTap={{ scale: 0.95 }}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:bg-gray-500"
              >
                {isSubmitting ? "Submitting..." : "Submit Answer"}
              </motion.button>
            </div>
          </div>) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm"
            >
              <p className="text-emerald-700 font-medium mb-4">{feedback}</p>
              <button onClick={handleNext} disabled={isFinishing} className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center disabled:opacity-60">
                {isFinishing ? "Finishing..." : "Next Question"} <BsArrowLeft size={18} />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Step2Interview;
