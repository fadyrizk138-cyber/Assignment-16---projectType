 import express from 'express'
import { authRouter, userRouter } from './modules/index.js';
import { globalErrorHandling } from './middleware/error.middleware.js';
import { PORT } from './config/config.js';
import connectDB from './DB/connection.database.js';
import { redisService } from './common/services/redis.servies.js';


const bootstrap = async():promise<void> =>{
    console.log("Application bootstrap successfuly❤️");
   const app : express.Express= express()


     app.use(express.json())

     app.get("/" , (req:express.Request , res:express.Response ,next:express.NextFunction)=>{
      res.status(200).json({message:`lanf page`}) 
     })



     app.use("/auth" , authRouter)
     app.use("/user" , userRouter)


     app.get("/*dummy" , (req:express.Request , res:express.Response ,next:express.NextFunction)=>{
      res.status(404).json({message:`invalid application`} ) 
     })
   
     app.use(globalErrorHandling)

     await connectDB()
     await redisService.connect()
    app.listen(PORT,()=>{
        console.log(`server is running on ${PORT}`); 
    })
}
export default bootstrap