import express from 'express'
import { addUserAddress, deleteUserAddress, getUserAddress, updateUserAddress } from '../controllers/addressController.js';
import { isAuthenticated } from '../middlewares/authMiddleware.js';

const router = express.Router()
router.post('/add-useraddress',isAuthenticated,addUserAddress)
router.get('/get-useraddress',isAuthenticated,getUserAddress)
router.delete('/delete-useraddress',isAuthenticated,deleteUserAddress)
router.patch('/update-useraddress',isAuthenticated,updateUserAddress)

export default router;