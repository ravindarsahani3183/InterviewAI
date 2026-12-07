import Express from "express";
import dotenv from "dotenv";
import connectDB from "./config/connectDb.js";
import autoRouter from './routes/auto.route.js';
import userRouter from './routes/user.route.js';
import interviewRouter from './routes/interview.route.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
// import paymentRouter from "./routes/payment.route.js";
dotenv.config();
const app = Express();
app.use(cors({
    // origin: 'http://localhost:5173',
    origin: "https://interview-ai-zeta-three.vercel.app",
    credentials: true,
}))


app.use(Express.json());
app.use(cookieParser());

app.use('/api/auth', autoRouter);
app.use('/api/user', userRouter);
app.use('/api/interview', interviewRouter);
// app.use('/api/payment', paymentRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>{
    console.log(`Server is running on http://localhost:${PORT}`);
    connectDB()
})
