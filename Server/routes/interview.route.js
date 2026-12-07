import express from "express";
import { upload } from "../middlewares/multer.js";
import isAuth from "../middlewares/isAuth.js";
import { analyzeResume, finishInterview, generateQuestion, getInterviewReport, getMYInterviews, submitAnswer } from "../controllers/interview.controller.js";
const interviewRouter = express.Router();

interviewRouter.post("/resume",
    isAuth,
    upload.single("resume"), 
    analyzeResume
);
interviewRouter.post("/generate-questions",
    isAuth,
    generateQuestion
);
interviewRouter.post("/submit-answer",
    isAuth,
    submitAnswer
);
interviewRouter.post("/finish",
    isAuth,
    finishInterview
);
interviewRouter.get("/get-interview",
    isAuth,
    getMYInterviews
);
interviewRouter.get("/report/:id",
    isAuth,
    getInterviewReport
);

export default interviewRouter;
