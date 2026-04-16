import express from 'express'
import { addOrder, allOrder, getOneOrder } from '../controllers/orderController.js';
import { isAuthenticated } from '../middlewares/authMiddleware.js'

const router = express.Router();
router.post('/addorder',isAuthenticated,addOrder)
router.get('/allorder',isAuthenticated,allOrder)
router.get('/getorder/:id',isAuthenticated,getOneOrder)

export default router;