import mongoose from 'mongoose'

const addressSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    fullname:{
        type:String,
        require:true,
    },
    phone:{
        type:String,
        required:true
    },
    pincode:{
        type:String,
        required:true,
    },
    state:{
        type:String,
        required:true,
    },
    city:{
        type:String,
        required:true,
    },
    street:{
        type:String,
        required:true,
    },
    landmark:{
        type:String,
        default:null,
    }, 
},{timestamps:true})

export const Address = mongoose.model('Address',addressSchema)