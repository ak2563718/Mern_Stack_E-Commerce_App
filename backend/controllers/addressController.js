import { asyncHandler } from '../utils/asyncHandler.js'
import { AppError } from  '../utils/AppError.js'
import { Address } from '../models/addressModel.js';
import { validatePhone } from '../utils/validate.js';


// 1. add address
export const addUserAddress = asyncHandler(async(req, res, next)=>{
    const userId = req.user?.id;
    let { fullname, phone, pincode, state, city, street, landmark} = req.body;
    if(!fullname || !phone || !pincode || !state || !city || !street){
        return next(new AppError("Please Fill all required field", 400))
    }
    fullname = fullname.trim().replace(/\s+/g," ")
    phone = phone.trim().replace(/\s+/g,"")
    pincode = pincode.trim()
    street = street.trim().replace(/\s+/g," ")
    validatePhone(phone);
    if(!phone.startsWith("+91")){
        phone = "+91" + phone;
    }
    const addressfound = await Address.findOne({userId})
    if(addressfound){
        return next(new AppError("User Address is already Created", 400))
    }
    const address = await Address.create({
        userId,
        fullname,
        phone,
        pincode,
        state,
        city,
        street,
        landmark,
    })
    res.status(201).json({
        success:true,
        message:'Address Created ',
        address
    })
})

// 2. Get address
export const getUserAddress = asyncHandler(async(req, res, next)=>{
    const userId = req.user?.id;
    if(!userId){
        return next(new AppError("Invalid Token", 401))
    }
    const address = await Address.findOne({userId})
    if(!address){
        return next(new AppError("Address not Created", 400))
    }
    res.status(200).json({
        success:true,
        address,
    })
})

// 3. Delete Address
export const deleteUserAddress = asyncHandler(async(req, res, next)=>{
    const userId = req.user?.id;
    if(!userId){
        return next(new AppError("Invalid token", 401))
    }
    const address = await Address.findOneAndDelete({userId})
    if(!address){
        return next(new AppError("No Address found ", 400))
    }
    res.status(200).json({
        success:true,
        message:"Address Deleted",
        address,
    })
})

// 4. Update Address
export const updateUserAddress = asyncHandler(async(req, res, next)=>{
    const userId = req.user?.id;
    let { fullname, phone, pincode, state, city, street, landmark } = req.body;
    if(!fullname && !phone && !pincode && !state && !city && !street &&!landmark){
        return next(new AppError("Please Provide something to update", 400))
    }
    const address = await Address.findOne({userId})
    if(!address){
        return next(new AppError("No address found", 400))
    }
    if(fullname){
        fullname = fullname.trim().split(/\s+/g," ")
        address.fullname = fullname;
    }
    if(phone){
        phone = phone.trim()
        if(!phone.startsWith("+91")){
            phone = "+91" + phone;
            validatePhone(phone)
        }
        address.phone = phone;
    }
    if(pincode){
        address.pincode = pincode.tim();
    }
    if(state){
        address.state = state.trim();
    }
    if(city){
        address.city = city.trim();
    }
    if(street){
        address.street = street.trim().replace(/\s+/g, " ")
    }
    if(landmark){
        address.landmark = landmark.trim();
    }
    await address.save();
    res.status(200).json({
        success:true,
        message:"Address Upadated",
        address,
    })
})