import { Router } from "express";
import { allAccount, getDashboard, login, register } from "../controller/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";




export const routes = new Router();

routes.post('/register', register);
routes.post('/login', login);
routes.get('/dashboard', verifyToken, getDashboard);
routes.get('/allAccount', allAccount);
