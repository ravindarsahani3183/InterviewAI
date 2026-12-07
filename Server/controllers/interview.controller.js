
import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import mongoose from "mongoose";
import { askAi } from "../services/openRouter.service.js";
import User from "../models/user.model.js"
import Interview from "../models/interview.model.js"

export const analyzeResume = async (req, res) => {
    let filepath;

    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Resume required"
            });
        }

        filepath = req.file.path;

        // Read uploaded PDF
        const fileBuffer = await fs.promises.readFile(filepath);
        const uint8Array = new Uint8Array(fileBuffer);

        const pdf = await pdfjsLib.getDocument({
            data: uint8Array
        }).promise;

        // Extract text from every page
        let resumeText = "";

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const content = await page.getTextContent();

            const pageText = content.items
                .map(item => item.str ?? "")
                .join(" ");

            resumeText += pageText + "\n";
        }

        resumeText = resumeText.replace(/\s+/g, " ").trim();

        if (!resumeText) {
            return res.status(400).json({
                message: "No readable text found in PDF"
            });
        }

        // Ask AI to extract resume information
        const message = [
            {
                role: "system",
                content: `Extract structured information from the resume.
Return ONLY valid JSON. Do not use Markdown or code fences.
Use exactly this structure:
{
  "role": "string",
  "experience": "string",
  "projects": ["project1", "project2"],
  "skills": ["skill1", "skill2"]
}`
            },
            {
                role: "user",
                content: resumeText
            }
        ];

        const aiResponse = await askAi(message);

        // Handle AI responses wrapped in Markdown code fences
        let parsed;

        if (typeof aiResponse === "string") {
            const cleanedResponse = aiResponse
                .trim()
                .replace(/^```(?:json)?\s*/i, "")
                .replace(/\s*```$/, "")
                .trim();

            parsed = JSON.parse(cleanedResponse);
        } else {
            parsed = aiResponse;
        }

        return res.json({
            role: parsed.role || "",
            experience: parsed.experience || "",
            projects: Array.isArray(parsed.projects)
                ? parsed.projects
                : [],
            skills: Array.isArray(parsed.skills)
                ? parsed.skills
                : [],
            resumeText
        });

    } catch (error) {
        console.error("Resume analysis error:", error);

        return res.status(500).json({
            message: error.message || "Resume analysis failed"
        });

    } finally {
        // Delete uploaded temporary PDF
        if (filepath && fs.existsSync(filepath)) {
            try {
                await fs.promises.unlink(filepath);
            } catch (cleanupError) {
                console.error("File cleanup error:", cleanupError);
            }
        }
    }
};


export const generateQuestion = async (req, res) => {
    try {
        let { role, experience, mode, resumeText, projects, skills } = req.body

        role = role?.trim();
        experience = experience?.trim();
        mode = mode?.trim();
        if (!role || !experience || !mode) {
            return res.status(400).json({ message: "Role, Experience and Mode are required." })
        }
        const user = await User.findById(req.userId)

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        // if (user.credit < 50) {
        //     return res.status(400).json({
        //         message: "Not enough credits. Minimum 50 required"
        //     })
        // }


        const REFILL_INTERVAL = 48 * 60 * 60 * 1000;
        const REFILL_AMOUNT = 100;

        const currentTime = Date.now();

        // Use last refill date, or account creation date for existing users
        const lastRefillTime = user.lastCreditRefillAt
            ? new Date(user.lastCreditRefillAt).getTime()
            : user.createdAt
                ? new Date(user.createdAt).getTime()
                : currentTime;

        // Refill ONLY when credits are zero or less
        if (Number(user.credit || 0) <= 0) {

            const elapsedTime = currentTime - lastRefillTime;

            if (elapsedTime >= REFILL_INTERVAL) {

                user.credit = 100;
                user.lastCreditRefillAt = new Date(currentTime);

                await user.save();

                console.log("100 free credits added successfully");
            } else {
                return res.status(400).json({
                    success: false,
                    message: "Your credits are exhausted. Please wait until your 48-hour refill.",
                    creditsLeft: user.credit,
                    nextRefillAt: new Date(lastRefillTime + REFILL_INTERVAL)
                });
            }
        }

        // Minimum 50 credits required for interview
        if (user.credit < 50) {
            return res.status(400).json({
                success: false,
                message: "Not enough credits. Minimum 50 required.",
                creditsLeft: user.credit
            });
        }


        const projectText = Array.isArray(projects) && projects.length ? projects.join(", ") : "None";

        const skillsText = Array.isArray(skills) && skills.length ? skills.join(", ") : "None";

        const safeResume = resumeText?.trim() || "None";

        const userPrompt = `
         Role:${role}
         Experience:${experience}
         InterviewMode:${mode}
         Projects:${projectText}
         Skills:${skillsText}
         Resume:${safeResume}
         `;

        if (!userPrompt.trim()) {
            return res.status(400).json({
                Message: "Prompt Content is empty"
            });
        }

        const messages = [
            {
                role: "system",
                content: `
                You are a real human interviewer conducting a professional interview.
                Speak in simple, natural English as if you are directly talking to the candidate.

                Generate Exactly 5 interview questions.

                Strict Rules:
                - Each question must contain between 15 and 25 words.
                - Each question must be a single complete sentence.
                - Do Not number them
                - Do Not add explanations.
                - Do Not add extra text before or after.
                - One question per line only.
                - Keep language simple and conversational.
                - Questions must feel practical and realistic.
                
                Difficulty Progression:
                Question 1 - easy
                Question 2 - easy
                Question 3 - medium
                Question 4 - medium
                Question 5 - hard

                Make questions based on the candidate's role, experience, interviewMode, projects, skills, and resume details.
                `
            },
            {
                role: "user",
                content: userPrompt
            }
        ];

        const aiResponse = await askAi(messages)

        if (!aiResponse || !aiResponse.trim()) {
            return res.status(500).json({
                message: "AI returned empty response"
            });
        }

        const questionsArray = aiResponse
            .split("\n")
            .map(q => q.trim())
            .filter(q => q.length > 0)
            .slice(0, 5)

        if (questionsArray.length === 0) {
            return res.status(500).json({
                messages: "AI failed to generate questions."
            });
        }

        user.credit -= 50
        await user.save();

        const interview = await Interview.create({
            userId: user._id,
            role,
            experience,
            mode,
            resumeText: safeResume,
            questions: questionsArray.map((q, index) => ({
                question: q,
                difficulty: ["easy", "easy", "medium", "medium", "hard"][index],
                timeLimit: [60, 60, 90, 90, 120][index]
            }))
        })

        res.json({
            interviewId: interview._id,
            creditsLeft: user.credit,
            userName: user.name,
            questions: interview.questions
        });

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: `failed to create interview ${error}` })
    }
}

export const submitAnswer = async (req, res) => {
    try {
        const { interviewId, questionIndex, answer, timeToken } = req.body

        if (!mongoose.isValidObjectId(interviewId) || !Number.isInteger(questionIndex) || questionIndex < 0) {
            return res.status(400).json({ message: "A valid interview ID and question index are required." })
        }

        if (typeof answer !== "string" || !Number.isFinite(timeToken) || timeToken < 0) {
            return res.status(400).json({ message: "A valid answer and elapsed time are required." })
        }

        const interview = await Interview.findOne({ _id: interviewId, userId: req.userId })
        if (!interview) {
            return res.status(404).json({ message: "Interview not found." })
        }

        const question = interview.questions[questionIndex]
        if (!question) {
            return res.status(400).json({ message: "Question not found." })
        }

        if (!answer.trim()) {
            question.score = 0;
            question.feedback = "You did not submit an answer.";
            question.answer = "";

            await interview.save();

            return res.json({
                feedback: question.feedback
            });
        }

        if (timeToken >= question.timeLimit) {
            question.score = 0;
            question.feedback = "Time limit exceeded. Answer not evaluated.";
            question.answer = answer;

            await interview.save();

            return res.json({
                feedback: question.feedback
            });
        }

        const messages = [{
            role: "system",
            content: `
            You are a professional human interviewer evaluating a candidate's answer in a real interview.

            Evaluate naturally and fairly, like a real person would.

            Score the answer in these areas (0 to 10):

            1. Confidence - Does the answer sound clear, confident, and will-presented?
            2. Communication - Is the language simple, clear, and complete?
            3. Correctness - Is the answer accurate, relevant, and complete?

            Rules:
            - Be realistic and unbiased.
            - Do not give random high scores.
            - If the answer is weak, score low.
            - If the answer is strong and  Detailed, score high.
            - consider clarity, structure, and relevance.

            Calculate: 
            finalScore = average of confidence, communication, and correctness(rounded to nearest whole number).

            Feedback Rules:
            - Write natural human feedback.
            - 10 to 15 words only.
            - Sound like real interview feedback.
            - Can suggest improvement if needed.
            - Do Not repeat the question.
            - Do Not explain scoring.
            - Keep tone professional and honest.

            Return ONLY valid JSON in this format:

            {
              "confidence": number,
              "communication": number,
              "correctness": number,
              "finalScore": number,
              "feedback": "short human feedback"
            }

            `
        },
        {
            role: "user",
            content: `
           Question: ${question.question}
           Answer: ${answer}
           `
        }
        ];

        const aiResponse = await askAi(messages)
        const cleanedResponse = aiResponse
            .trim()
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "")
            .trim()
        const parsed = JSON.parse(cleanedResponse);

        if (
            !Number.isFinite(parsed.confidence) ||
            !Number.isFinite(parsed.communication) ||
            !Number.isFinite(parsed.correctness) ||
            !Number.isFinite(parsed.finalScore) ||
            typeof parsed.feedback !== "string"
        ) {
            throw new Error("AI returned an invalid answer evaluation")
        }

        question.answer = answer;
        question.confidence = parsed.confidence;
        question.communication = parsed.communication;
        question.correctness = parsed.correctness;
        question.score = parsed.finalScore;
        question.feedback = parsed.feedback;
        await interview.save();

        return res.status(200).json({ feedback: parsed.feedback })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: `failed to submit answer ${error}` })
    }
}

export const finishInterview = async (req, res) => {
    try {
        const { interviewId } = req.body
        if (!mongoose.isValidObjectId(interviewId)) {
            return res.status(400).json({ message: "A valid interview ID is required." })
        }

        const interview = await Interview.findOne({ _id: interviewId, userId: req.userId })
        if (!interview) {
            return res.status(404).json({ message: "Interview not found." })
        }

        const totalQuestions = interview.questions.length;

        let totalScore = 0;
        let totalConfidence = 0;
        let totalCommunication = 0;
        let totalcorrectness = 0;

        interview.questions.forEach((q) => {
            totalScore += q.score || 0;
            totalConfidence += q.confidence || 0;
            totalCommunication += q.communication || 0;
            totalcorrectness += q.correctness || 0;
        });

        const finalScore = totalQuestions ? totalScore / totalQuestions : 0;

        const avgConfidence = totalQuestions ? totalConfidence / totalQuestions : 0;
        const avgCommunication = totalQuestions ? totalCommunication / totalQuestions : 0;
        const avgcorrectness = totalQuestions ? totalcorrectness / totalQuestions : 0;

        interview.finalScore = finalScore;
        interview.status = "completed"

        await interview.save();
        return res.status(200).json({
            finalScore: Number(finalScore.toFixed(1)),
            confidence: Number(avgConfidence.toFixed(1)),
            communication: Number(avgCommunication.toFixed(1)),
            correctness: Number(avgcorrectness.toFixed(1)),
            questionWiseScore: interview.questions.map((q) => ({
                question: q.question,
                score: q.score || 0,
                feedback: q.feedback || "",
                confidence: q.confidence || 0,
                communication: q.communication || 0,
                correctness: q.correctness || 0,
            })),
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: ` failed to finish interview ${error}` })
    }
}



export const getMYInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({ userId: req.userId })
            .sort({ createdAt: -1 })
            .select("role experience mode finalScore status createdAt");

        return res.status(200).json(interviews);

    } catch (error) {
        console.error("getMYInterviews error:", error);

        return res.status(500).json({
            message: `Failed to find current user's interviews: ${error.message}`
        });
    }
};



export const getInterviewReport = async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.id);

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        const questions = interview.questions || [];
        const totalQuestions = questions.length;

        let totalConfidence = 0;
        let totalCommunication = 0;
        let totalCorrectness = 0;

        questions.forEach((q) => {
            totalConfidence += q.confidence || 0;
            totalCommunication += q.communication || 0;
            totalCorrectness += q.correctness || 0;
        });

        const avgConfidence = totalQuestions
            ? totalConfidence / totalQuestions
            : 0;

        const avgCommunication = totalQuestions
            ? totalCommunication / totalQuestions
            : 0;

        const avgCorrectness = totalQuestions
            ? totalCorrectness / totalQuestions
            : 0;

        return res.status(200).json({
            finalScore: interview.finalScore,
            confidence: Number(avgConfidence.toFixed(1)),
            communication: Number(avgCommunication.toFixed(1)),
            correctness: Number(avgCorrectness.toFixed(1)),
            questionWiseScore: questions
        });

    } catch (error) {
        console.error("getInterviewReport error:", error);

        return res.status(500).json({
            message: "Failed to fetch interview report",
            error: error.message
        });
    }
}
