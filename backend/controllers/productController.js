import { Product } from '../models/productModel.js';
import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js';


// ---------------1. Admin/Seller controller --------Add products
export const addproduct = asyncHandler(async(req, res, next)=>{
  let { title, description, price, stock, size, color } = req.body;
    if(!title || !description || price == 0  || stock == 0 || !size || !color){
        return next(new AppError("Please provide all field details"))
    }
    title = title.trim().replace(/\s+/g, " ");
    description = description.trim().replace(/\s+/g, " ");
    price = Number(price);
    stock = Number(stock);
    size = size.split(",").map((s)=>s.trim());
    color = color.split(",").map((c)=>c.trim());


    const product = await Product.create({
        title:title,
        description:description,
        price:price,
        stock:stock,
        attributes:{
            size:size,
            color:color,
        }
    })
    res.status(201).json({
        success:true,
        message:"Post created Successfully",
        product
    })
})

// 2. Delete Product
export const deleteproduct = asyncHandler(async(req, res, next )=>{
    const id = req.params.id;
    const product = await Product.findByIdAndDelete(id)
    if(!product){
        return next(new AppError("Product not found", 400))
    }
    res.status(200).json({
        success:"true",
        message:"Product Deleted Successfully",
        product,
    })
})

// 3.Update Product 
export const updateProduct = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    let { title, description, price, stock, size, color} =req.body;
    if(!title && !description && price == 0 && stock == 0 && !size && !color){
        return next(new AppError("Please Fill at least one field for update"))
    }
    const product = await Product.findById(id)
    if(!product){
      return  next(new AppError("Product not found", 400))
    }
    if(title){
        product.title = title.trim().replace(/\s+/g," ");
    }
    if(description){
        product.description = description.trim().replace(/\s+/g," ");
    }
    if(price){
        product.price = Number(price);
    }
    if(stock){
        product.stock = Number(stock);
    }
    if(size){
        product.size = size.split(',').map((s)=>s.trim())
    }
    if(color){
        product.color = color.split(',').map((c)=>c.trim())
    }
    await product.save()
    res.status(200).json({
        message:"Product updated successfully",
        success:true,
        product,
    })

})



// ---------------------------Normal Routes -----------------
// 1. Get all Product
export const allproducts = asyncHandler(async(req, res, next)=>{
    const product = await Product.find({})
    if(!product){
        return next(new AppError("No Product Found" , 400))
    }
    res.status(200).json({
        totalproduct:product.length,
        success:true,
        message:"Product Found ",
        product
    })
})

// 2. Get a product by productId
export const getSingleProduct = asyncHandler(async(req, res, next)=>{
    const id = req. params.id;
    const product = await Product.findById(id)
    if(!product){
        return next(new AppError("Product not found", 400))
    }
    res.status(200).json({
        success:true,
        message:"Product found",
        product
    })
})


// 3. Find product with searchbar
export const getProductWithSearch = asyncHandler(async(req, res, next)=>{
    const { query } = req.query;
    const product = await Product.find({
        $or :[
            {title:{$regex: query, $options: "i"}},
        ]
    })
    if(!product){
        return next(new AppError("Product Not Found"))
    }
    res.status(200).json({
        success:true,
        message:"Product found",
        product,
    })
})
