import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:["customer","seller","admin"],
        default:"customer",
    },
    email:{
        type:String,
        required:true,
        unique:true,
    },
    phone:{
        type:String,
        unique:true,
        default:null,
    },
    password:{
        type: String,
        default:null,
    },
    authProvider:{
        type:String,
        enum:["local","google"],
        required:true,
    },
    googleId:{
        type:String,
        default:null,
    },
    otp:{
        type:String,
        default:null,
    },
    otpvalidity:{
        type:Date,
        default:null,
    },
    avatar:{
        url:{type:String , default:null}
    },
    addressId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Address",
        default:null,
    },
    refreshToken:{
        type:String,
        default:null,
    },
    isOtpverified:{
        type:Boolean,
        default:false,
    }
},{timestamps:true})

export const User = mongoose.model("User",userSchema)