import { decodeRefreshtoken} from '../config/tokenCreation.js'


export const isAuthenticated = (req, res, next)=>{
    try{
    const token = req.cookies.uid;
    if(!token){
        return res.status(401).json({
            success:false,
            message:'Unauthorized',
        })
    }
        const decoded = decodeRefreshtoken(token);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success:false,
            message:'Invalid token',
        })
    }
}