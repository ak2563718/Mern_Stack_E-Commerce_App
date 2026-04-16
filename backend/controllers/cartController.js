import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { Cart } from "../models/cartModel.js";


// 1. Add Cart Item
export const addCart = asyncHandler(async (req, res, next) => {
    const { productId, quantity, price } = req.body;
    const userId = req.user.id;
    if (!productId || quantity <= 0 || price <= 0) {
        return next(new AppError("Please provide valid details", 400));
    }

    // 🔍 Find cart by userId (NOT findById)
    let cart = await Cart.findOne({ userId });
    if (cart) {
        // 🔍 Check if product already exists
        const existingItem = cart.items.find(
            (item) => item.productId.toString() === productId
        );

        if (existingItem) {
            // ✅ Increase quantity
            existingItem.quantity += parseInt(quantity);
        } else {
            // ✅ Add new product
            cart.items.push({ productId, quantity, price });
        }

        // ✅ Recalculate total price
        cart.totalprice = cart.items.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );
        await cart.save();
    } else {
        // 🆕 Create new cart
        cart = await Cart.create({
            userId,
            items: [{ productId, quantity, price }],
            totalprice: price * quantity,
        });
    }
    res.status(201).json({
        success: true,
        message: "Product added to cart",
        cart,
    });
});

// 2. Get User Cart
export const getCart = asyncHandler(async(req, res, next)=>{
    const userId = req.user?.id;
    if(!userId){
        return next(new AppError("Invalid token", 400))
    }
    const cart = await Cart.findOne({userId}).populate("items.productId","title price")
    if(!cart){
        return next(new AppError("cart not found", 400))
    }
    res.status(200).json({
        success:true,
        message:'Cart Items found',
        cart
    })
})


// 3. export const deleteone item from cart
export const deleteOneItem = asyncHandler(async(req, res, next)=>{
    const id = req.params.id;
    const userId = req.user.id;
    const cart = await Cart.findOne({userId})
    if(!cart){
        return next(new AppError("Cart is empty", 400))
    }
    cart.items =  cart.items.filter((item)=> item.productId.toString() !== id)
    await cart.save();
    res.status(200).json({
        success:true,
        message:"Cart Item Deleted",
        cart,
    })
})

// 4. Delete Items from cart
export const deleteCart = asyncHandler(async(req, res, next)=>{
    const userId = req.user?.id;
    const cart = await Cart.findOneAndDelete({userId})
    if(!cart ){
        return next(new AppError("Cart is empty", 400))
    }
    res.status(200).json({
        success:true,
        message:"Cart Item Deleted",
        cart
    })
})