import {asyncHandler} from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js'
import { Category } from '../models/categoryModel.js';

// Admin routes
// 1. Add category
export const addcategory = asyncHandler(async(req, res, next)=>{
        const {name} = req.body;
        if(!name){
            return next(new AppError('please provide category name', 400))
        }
        const slug = name.toLowerCase().split(' ').join('-')
        const data = await Category.create({
            name:name,
            slug: slug,
        })
        res.status(200).json({
            success:true,
            message:"category added",
            data
        })
})


// 2. update Category
export const updateCategory = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    const { name } = req.body;
    if(!name){
        return next(new AppError("Please provide name to update name", 400))
    }
    const data = await Category.findByIdAndUpdate(id, {name:name, slug:name.toLowerCase().split(" ").join("-")},{new:true})
    if(!data){
        return next(new AppError("No Category found", 400))
    }
    res.status(200).json({
        success:true,
        message:"Category Updated",
        data
    })
})

// 3. delete Category
export const deleteCategory = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    const data = await Category.findByIdAndDelete(id)
    if(!data){
        return next(new AppError("Category not found", 400))
    }
    res.status(200).json({
        success:true,
        message:"Category Deleted",
        data,
    })
})



// User Routes
export const allCategory = asyncHandler(async(req, res, next)=>{
    const data = await Category.find({})
    if(!data){
        return next(new AppError("Nothing found", 400))
    }
    res.status(200).json({
        success:true,
        data,
    })
})