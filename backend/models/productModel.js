import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
    title:{type:String, required:true},
    description:{type:String, required:true, maxlength:500},
    brand:{type:String, default:null},
    userId:{type:mongoose.Schema.Types.ObjectId , ref:"User", default:null},
    categoryId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Category",
        default:null,
    },
    price:{type:String, required:true,},
    discountprice:{type:String, default:0},
    stock:{type:Number, default:0},
    images:[{
        secure_url:{type:String, default:null},
        public_id:{type:String, default:null},
    }],
    ratingaverage:{type:String, default:null},
    ratingcound:{type:Number , defautl:null},
    attributes:{
        size:[],
        color:[],
    }
},{timestamps:true})

export const Product = mongoose.model('Product', productSchema)