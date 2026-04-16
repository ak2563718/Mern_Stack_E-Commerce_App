import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId, ref:"User", required:true
    },
    items:[{
        productId:{type:mongoose.Schema.Types.ObjectId,ref:"Product",required:true},
        name:{type:String, required:true},
        price:{type:Number, required:true,},
        quantity:{type:Number, required:true},
    }],
    shippingId:{type:mongoose.Schema.Types.ObjectId,ref:"Address",required:true},
    paymentMode:{type:String, enum:["cash","online"],required:true},
    paymentStatus:{type:String, enum:["pending","paid","failed"],default:"pending"},
    orderStatus:{type:String, enum:["placed","packed","shipped","delivered"],default:"placed"},
    totalAmount:{type:Number, required:true},
    isPaid:{type:Boolean, default:false},
    paidAt:{type:Date, default:null},
},{timestamps:true})

orderSchema.index({ userId: 1, createdAt: -1 });
export const Order = mongoose.model("Order",orderSchema)