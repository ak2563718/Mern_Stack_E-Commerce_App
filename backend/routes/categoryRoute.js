import express from 'express'
import { addcategory, updateCategory, deleteCategory, allCategory } from '../controllers/categoryController.js';

const router = express.Router()
// Admin/seller Routes
router.post('/addcategory',addcategory)
router.patch('/updatecategory/:id',updateCategory)
router.delete('/deletecategory/:id',deleteCategory)

// Use Routes
router.get('/allcategory',allCategory)
export default router;