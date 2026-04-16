import express from 'express';
import cors from "cors";
import dotenv from 'dotenv'
import dbConnection from './config/dbConnection.js';
import { errorMiddleware } from './middlewares/errorMiddleware.js';
import userRoute from './routes/userRoute.js'
import productRoute from './routes/productRoute.js'
import categoryRoute from './routes/categoryRoute.js'
import cartRoute from './routes/cartRoute.js'
import addressRoutes from './routes/addressRoute.js'
import orderRoute from './routes/orderRoute.js'
import cookieParser from 'cookie-parser';

const app = express()
dotenv.config()
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true,
}
))
app.use(express.json())
app.use(express.urlencoded({extended:false}))
app.use(cookieParser())
app.use('/api/user',userRoute)
app.use('/api/product',productRoute)
app.use('/api/category',categoryRoute)
app.use("/api/cart",cartRoute)
app.use('/api/address',addressRoutes)
app.use('/api/order',orderRoute)

app.use(errorMiddleware)

const Port = process.env.PORT || 3000;
const uri = process.env.MONGO_URI;
app.listen(Port,async()=>{
    await dbConnection(uri)
    console.log(`server is running at port ${Port}`)
})