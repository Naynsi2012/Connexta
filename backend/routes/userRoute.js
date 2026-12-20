import express from 'express'
import { login ,register ,logout, getOtherusers } from '../controllers/userController.js';
import isAuthenticated from '../middleware/isAuthenticated.js';


const router = express.Router()

router.route("/register").post(register)
router.route("/login").post(login)
router.route("/logout").post(logout)
router.route("/").get(isAuthenticated,getOtherusers)


export default router;


