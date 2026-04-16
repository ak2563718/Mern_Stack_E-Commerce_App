import express from 'express'
import { addproduct, allproducts, deleteproduct, getProductWithSearch, getSingleProduct, updateProduct } from '../controllers/productController.js';

const router = express.Router()
//Admin routes
router.post('/addproduct',addproduct)
router.delete('/deleteproduct/:id',deleteproduct)
router.patch('/updateproduct/:id',updateProduct)

//Normal Routes
router.get('/products',allproducts)
router.get('/product/:id',getSingleProduct)
router.get('/searchproduct',getProductWithSearch)
export default router;