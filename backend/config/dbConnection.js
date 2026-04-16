import mongoose from "mongoose";

export default async function dbConnection(uri){
    await  mongoose.connect(uri)
    .then(()=>console.log("Database Connected Successfully"))
    .catch((error)=>(console.error(error)))
}