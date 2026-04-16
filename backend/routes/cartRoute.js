import express from 'express'
import { addCart, deleteCart, deleteOneItem, getCart } from '../controllers/cartController.js'
import { isAuthenticated } from '../middlewares/authMiddleware.js';
const router = express.Router()
router.get('/cart',isAuthenticated,getCart)
router.post('/addcart',isAuthenticated,addCart)
// router.patch('/update/cart/:id')
router.delete('/clearcart',isAuthenticated,deleteCart)
router.delete('/removeitem/:id', isAuthenticated,deleteOneItem)


export default router;