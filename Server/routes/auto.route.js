import express from 'express';
import {googleAuth, logout} from  "../controllers/auth.controller.js"

const autoRouter = express.Router();

autoRouter.post('/google', googleAuth);
autoRouter.post('/logout', logout);

export default autoRouter;
