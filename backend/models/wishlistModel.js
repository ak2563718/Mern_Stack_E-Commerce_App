import mongoose from 'mongoose'

const wishSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    products:[
       { productId:{type:mongoose.Schema.Types.ObjectId, ref:"Product",required:true,}}
    ]
},{timestamps:true,})


export const WishList = mongoose.model("WishList",wishSchema)