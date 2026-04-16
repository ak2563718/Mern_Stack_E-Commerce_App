import {asyncHandler} from '../utils/asyncHandler.js'
import{ AppError} from '../utils/AppError.js'
import { validateEmail, validatePassword, validatePhone } from '../utils/validate.js'
import { User } from '../models/userModel.js';
import bcrypt from 'bcrypt'
import validator from 'validator'
import { decodeRefreshtoken, generateAccessToken, verifyTempToken, generatRefreshetoken, temptoken } from '../config/tokenCreation.js';
import { generateOtp } from '../config/generateOtp.js';
import { sendOtptoEmail } from '../config/resend.js';

// 1. Signup user with Local email and password
export const signupUser = asyncHandler(async (req, res, next) => {
    let { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
        return next(new AppError("Please fill all required fields", 400));
    }
    // Normalize
    name = name.trim();
    email = email.toLowerCase().trim();
    phone = phone.trim();
    if (!phone.startsWith("+91")) {
        phone = "+91" + phone;
    }
    // Validate
    validateEmail(email);
    validatePhone(phone);
    validatePassword(password);

    // Check existing user (optimized)
    const existingUser = await User.findOne({
        $or: [{ email }, { phone }]
    });
    if (existingUser) {
        return next(new AppError("User already exists", 409));
    }
    // Create user
    const user = await User.create({
        name,
        email,
        phone,
        password: await bcrypt.hash(password, 10),
        authProvider: "local",
    });
    const { password: _, ...safeData } = user.toObject();
    res.status(201).json({
        success: true,
        user: safeData,
        message: "User created successfully"
    });
});


// 2. signup or login User with google OAuth services
// export const getgoogleuser = asyncHandler(async(req, res, next)=>{
//     const user = req.user;
//     const token = generatetoken(user);
//     res.cookie('uid',token,{
//         httpOnly:true,
//         secure:true,
//         sameSite:"none",
//         maxAge:60*60*60*1000,
//     })
//     res.redirect('http://localhost:5173')
// })


//3. login User through local email and password

export const login = asyncHandler(async(req, res, next)=>{
    const { identifier, password } = req.body;
    if(!identifier || !password ){
       return next(new AppError("Please fill both field for login", 400))
    }
    const findby = {};
    if(validator.isEmail(identifier)){
        findby.email = identifier.toLowerCase().trim()
    }else{
         let phone = identifier.replace(/\s+/g, "");
         if(!phone.startsWith("+91")){
            phone = "+91" + phone;
         }
        validatePhone(phone)
        findby.phone = phone;
    }
    const user = await User.findOne(findby)
    if(!user){
        return next(new AppError("No user found", 401))
    }
    const matched = await bcrypt.compare(password, user.password)
    if(!matched){
        return next(new AppError("Password Wrong", 401))
    }
    const token = generatRefreshetoken(user);
     user.refreshToken = token;
     await user.save();
    const accessToken = generateAccessToken(user);
    res.cookie("uid",token,{
        httpOnly:true,
        secure:true,
        samSite:"none",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    const {password: _ ,...safedata} = user.toObject()
    res.status(200).json({
        success:true,
        message:"User login successfully",
        user:safedata,
        accessToken,
    })
})


// 4. Refresh access token
export const refreshToken = asyncHandler(async(req, res, next)=>{
        const token = req.cookies.uid;
        if(!token){
            return next(new AppError("No token provided", 400))
        }
        const decoded = decodeRefreshtoken(token);
        const user = await User.findById(decoded.id);
        if(!user || user.refreshToken !== token){
            return next(new AppError("Invalid token", 401))
        }
        const accessToken = generateAccessToken(user);
        res.status(200).json({
            success:true,
            accessToken,
        })
})


// 5. Fogot password 
export const forgotPassword = asyncHandler(async(req, res, next)=>{
    const { email } = req.body;
    if(!email){
        return next(new AppError("Please Provide email for furter process", 400));
    }
    validateEmail(email);
    const user = await User.findOne({email})
    if(!user){
        return next(new AppError("Email Not Registered ", 400));
    }
    const otp = generateOtp();
    user.otp = otp;
    user.otpvalidity = Date.now() + 5 * 60 * 1000;
    await user.save();
    await sendOtptoEmail(email, otp);
    const token = temptoken(email);
    res.cookie('mail',token,{
        httpOnly:true,
        secure:true,
        samSite:"none",
        maxAge: 5 * 60 * 1000,
    })
    res.status(200).json({
        success:true,
        message:'Otp sent Successfully',
    })
})

// 6. Verify Email
export const verifyEmail = asyncHandler(async(req, res, next)=>{
   const {otp} = req.body;
       const token = req.cookies.mail;
       const email = verifyTempToken(token).email
       const user = await User.findOne({email})
       if(user.otpvalidity < Date.now()){
           return next(new AppError('Otp Expired', 400))
       }
       if(user.otpvalidity > Date.now() && user.otp !== otp){
           return next(new AppError('wrong Otp'))
       }
       if(user.otpvalidity > Date.now() && user.otp === otp){
           user.otp =null;
           user.otpvalidity = null;
           await user.save();
       }
       return res.status(200).json({
               success:true,
               message:'Otp verified successfully'
           })
})


// 7. Reset Password
export const resetPassword = asyncHandler(async(req, res, next)=>{
    const { password } = req.body;
    const email = verifyTempToken(req?.cookies?.mail).email;
    if(!password){
        return next(new AppError("No password found in field", 400))
    }  
    validatePassword(password);
    if(!email){
        return next(new AppError("No token found", 400))
    }
    const user = await User.findOne({email})
    if(!user){
        return next(new AppError("No user found", 400))
    }
    if(user.isOtpverified === true){
        user.password = bcrypt.hash(password, 10);
        user.isOtpverified = false;
        await user.save();
    }
    const { password: _ , ...safeData}= user.toObject()
    res.status(200).json({
        success:true,
        message:'Password updated successfully',
        user:safeData,
    })
})

// 8. Logout User
export const logoutUser = asyncHandler(async(req, res, next)=>{
    const id = req.user?.id;
    if(!id){
        return next(new AppError("Invalide Token", 400))
    }
    const user = await User.findById(id)
    if(!user){
        return next(new AppError("No user found", 400))
    }
    user.refreshToken = null,
    await  user.save();
    res.clearCookie('uid',{
        httpOnly:true,
        secure:true,
        sameSite:"none",
    })
    res.status(200).json({
        success:true,
        message:"user Logged out ",
    })
})



//-----Users api-------
export const userInfo = asyncHandler(async(req, res, next)=>{
    const id = req.user?.id;
    if(!id){
        return next(new AppError("Invalid token", 400))
    }
    const user = await User.findById(id)
    if(!user){
        return next(new AppError("No user found", 400))
    }
    const {password: _ , ...safeData} = user.toObject();
    res.status(200).json({
        success:true,
        message:"User found",
        user
    })
})

// 2. update user profile
export const upateProfile = asyncHandler(async(req, res, next)=>{
    let { name , phone, email } = req.body;
    const  id  = (req.user?.id);
    if(!id){
        return next(new AppError("No token found", 400))
    }
    if(!name && !phone && !email){
        return next(new AppError("Please provide something to update", 400))
    }
    const user = await User.findById(id)
    if(!user){
        return next(new AppError("No use found", 400))
    }
    if(name) user.name = name;
    if(phone){
        if(!phone.startsWith("+91")){
            phone = phone + "+91";
        }
      validatePhone(phone)
      user.phone = phone;
    }
    if(email){
        email = email.toLowerCase()
        validateEmail(email)
        user.email = email;
    }
    await user.save();
    const {password: _ , ...safedata} = user.toObject();
    res.status(200).json({
        success:true,
        message:"User updatedsuccessfully",
        user:safedata,
    })
})

// 3. Udpate password
export const updatePassword = asyncHandler(async(req, res, next)=>{
    const { password } = req.body;
    const id  = (req.user?.id);
    if(!id){
        return next(new AppError("Invalid token", 400))
    }
    if(!password){
        return next(new AppError("Please provide password", 400))
    }
    validatePassword(password);
    const user = await User.findByIdAndUpdate(id, {password:password},{new:true})
    if(!user){
        return next(new AppError("User not found", 400))
    }
    res.status(200).json({
        success:true,
        message:"Password Updated"
    })
})

// 4. Deleted User Account
export const deleteUser = asyncHandler(async(req, res, next)=>{
    const id = req.user?.id;
    if(!id){
        return next(new AppError("Invalid Token", 400))
    }
    const user = await User.findByIdAndDelete(id)
    if(!user){
        return next(new AppError("No user found", 400))
    }
    res.status(200).json({
        success:true,
        message:"User Deleted Successfully",
    })
})