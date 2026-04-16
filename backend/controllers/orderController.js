import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from '../utils/AppError.js'
import { Order } from '../models/orderModel.js';

// 1. add order 
export const addOrder = asyncHandler(async (req, res, next) => {
    const {
        productId,
        name,
        quantity,
        price,
        shippingId,
        paymentMode
    } = req.body;

    const userId = req.user.id;

    // 🔴 1. Basic validation
    if (!productId || !name || !quantity || !price || !shippingId || !paymentMode) {
        return next(new AppError("Please provide all required fields", 400));
    }

    // 🔴 2. Prepare items array (as per schema)
    const items = [{
        productId,
        name,
        quantity,
        price
    }];

    // 🧮 3. Calculate total amount (backend safe)
    const totalAmount = price * quantity;

    // 🔐 4. Payment logic
    let paymentStatus = "pending";
    let isPaid = false;

    if (paymentMode === "cash") {
        paymentStatus = "pending"; // COD
        isPaid = false;
    }

    if (paymentMode === "online") {
        paymentStatus = "pending"; // will update after verification
        isPaid = false;
    }

    // 💾 5. Create order
    const order = await Order.create({
        userId,
        items,
        shippingId: shippingId,
        paymentMode,
        paymentStatus,
        orderStatus: "placed",
        totalAmount,
        isPaid
    });

    res.status(201).json({
        success: true,
        message: "Order placed successfully",
        order
    });
});



// 2. get all order of user 
export const allOrder = asyncHandler(async(req, res, next)=>{
    const userId = req.user?.id;
    if(!userId){
        return next(new AppError("Invalid tokne", 400))
    }
    const order = await Order.findOne({userId})
    if(!order){
        return next(new AppError("No order found", 400))
    }
    res.status(200).json({
        success:true,
        order,
    })
})


// 3. get order by Id
export const getOneOrder = asyncHandler(async(req, res, next)=>{
    const productid = req.params.id;
    const userId = req.user.id;
    const order = await Order.findOne({userId})

    const found = order.items.map((item)=>item.productId === productid)
    if(!found){
        return next(new AppError("Order not found"))
    }
    res.status(200).json({
        success:true,
        found
    })
})