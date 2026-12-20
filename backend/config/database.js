import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () =>{

    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log(`mongodb connected`)

    }catch(error){
        console.log(`error is ${error.message}`)
        process.exit(1)
    }
}


export default connectDB;