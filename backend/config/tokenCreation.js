import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
dotenv.config()

const secretkey= process.env.SECRET_KEY;
export const generatRefreshetoken=(user)=>{
    return jwt.sign({
        id:user._id,
        name:user.name,
        email:user.email,
        role: user.role,
    },secretkey,{
        expiresIn:"7d",
    })
}

export const generateAccessToken = (user)=>{
    return jwt.sign({
        id:user._id,
        name:user.name,
        role:user.role,
    },secretkey,
    {expiresIn: "15mins"})
}

export const decodeRefreshtoken =(token)=>{
    if(!token) return null;
    return jwt.verify(token,secretkey)
}

export const decodeAccessToken = (token)=>{
    if(!token) return null;
    return jwt.verify(token, secretkey)
}


export const temptoken = (email)=>{
   return jwt.sign({
        email,
    },secretkey)
}

export const verifyTempToken =(token)=>{
    if(!token) return null;
    return jwt.verify(token, secretkey)
}