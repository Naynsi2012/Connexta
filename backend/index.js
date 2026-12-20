import express from 'express'
import dotenv from 'dotenv'
dotenv.config()
import cookieParser from 'cookie-parser';
import cors from 'cors';

import connectDB from './config/database.js';
import userRoute from './routes/userRoute.js';
import messageRoute from './routes/messageRoute.js'


const app = express();

const port = process.env.PORT || 5000

// midddleware
app.use(express.urlencoded({extended:true}))
app.use(express.json())
app.use(cookieParser())
const corsOption={
    origin:'http://localhoost:3000',
    credentials: true
}
app.use(cors(corsOption))


// routes
app.use("/api/v1/user",userRoute)
app.use("/api/v1/message",messageRoute)


const startserver = async ()=>{

    try{
        await connectDB()

        app.listen(port,()=>{
            console.log(`app is listening on ${port}`)
        })

    }
    catch(error){
        console.log(`message : ${error.message}`)
    }
}

startserver()